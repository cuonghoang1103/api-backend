/**
 * Chạy các đoạn Java của mô phỏng bean (frontend/src/components/dev-lab/engine/bean.ts) bằng Spring thật, ghi console vào engine/bean-that.json.
 * `bean.test.ts` so lõi với tệp đó nên test không cần Java. Chỉ chạy lại khi đổi mã trong bài.
 *
 *   npx tsx scripts/lab-bean-that.mts     # cần JDK 21 và Spring trong ~/.m2 (chạy ngoại tuyến)
 */
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BAI_BEAN } from '../frontend/src/components/dev-lab/engine/bean';

const SPRING = '7.0.10'; const JAVA = process.env.JAVA_HOME ?? '/opt/homebrew/opt/openjdk@21'; const RA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../frontend/src/components/dev-lab/engine/bean-that.json');
const kho = path.join(os.homedir(), '.m2/repository'); const jar = (g: string, a: string, v: string) => path.join(kho, g, a, v, `${a}-${v}.jar`);
const CP = [...['context', 'core', 'beans', 'aop', 'tx', 'expression'].map((x) => jar('org/springframework', `spring-${x}`, SPRING)), jar('jakarta/annotation', 'jakarta.annotation-api', '3.0.0'), jar('commons-logging', 'commons-logging', '1.3.6'), jar('org/jspecify', 'jspecify', '1.0.0'), jar('io/micrometer', 'micrometer-observation', '1.16.5'), jar('io/micrometer', 'micrometer-commons', '1.16.5')].filter((x) => { if (!fs.existsSync(x)) console.warn('thiếu', x); return fs.existsSync(x); });
const goc = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'bn-')); const NHAP = ['java.util.*', 'java.util.concurrent.*', 'org.springframework.beans.factory.*', 'org.springframework.beans.factory.annotation.*', 'org.springframework.context.annotation.*', 'org.springframework.stereotype.*', 'org.springframework.transaction.*', 'org.springframework.transaction.annotation.*', 'org.springframework.transaction.support.*', 'jakarta.annotation.*'].map((x) => `import ${x};`).join('\n');
/** Phần không hiện trên màn hình: cấu hình, giao dịch giả in BEGIN/COMMIT, và những lời gọi mà mô phỏng nói tới. */
const CHUNG = `
@Configuration @EnableTransactionManagement(proxyTargetClass = true) class Cfg { @Bean PlatformTransactionManager tm() { return new AbstractPlatformTransactionManager() {
  protected Object doGetTransaction() { return new Object(); } protected void doBegin(Object t, TransactionDefinition d) { System.out.println("BEGIN"); } protected void doCommit(DefaultTransactionStatus s) { System.out.println("COMMIT"); } protected void doRollback(DefaultTransactionStatus s) { System.out.println("ROLLBACK"); } }; } }`;
const CHAY: Record<string, { lop: string; them?: string; goi: string }> = {
  start: { lop: 'PhoneBook.class, SmsGateway.class', them: '@Component class PhoneBook { public String toString() { return "PhoneBook"; } }', goi: 'var g = c.getBean(SmsGateway.class); System.out.println("class: " + g.getClass().getSimpleName()); g.send();' },
  proto: { lop: 'Cart.class, Shop.class', goi: 'var s = c.getBean(Shop.class); System.out.println("mine: " + s.mine()); System.out.println("mine: " + s.mine()); System.out.println("fresh: " + s.fresh()); System.out.println("fresh: " + s.fresh());' },
  // Thứ tự hai luồng được ghim: Lan ghi, Minh ghi, Lan đọc, Minh đọc. Ngoài đời thứ tự này do thời gian chờ quyết định.
  shared: { lop: 'Profile.class', them: '@interface RestController {}', goi: 'var p = c.getBean(Profile.class); var lan = new Thread(() -> System.out.println(p.me("Lan")), "Lan"); var minh = new Thread(() -> System.out.println(p.me("Minh")), "Minh"); lan.start(); Hen.ghi.get("Lan").await(); minh.start(); Hen.ghi.get("Minh").await(); Hen.doc.get("Lan").countDown(); lan.join(); Hen.doc.get("Minh").countDown(); minh.join();' },
  proxy: { lop: 'OrderService.class', goi: 'var o = c.getBean(OrderService.class); o.place(); System.out.println("--"); o.placeAll();' },
  stop: { lop: 'LogBuffer.class', goi: 'c.registerShutdownHook(); var b = c.getBean(LogBuffer.class); b.add("a"); b.add("b"); System.out.println("PID " + ProcessHandle.current().pid()); Thread.sleep(20000);' },
};
const HEN = 'class Hen { static final Map<String, CountDownLatch> ghi = Map.of("Lan", new CountDownLatch(1), "Minh", new CountDownLatch(1)), doc = Map.of("Lan", new CountDownLatch(1), "Minh", new CountDownLatch(1)); static void cho() { try { var t = Thread.currentThread().getName(); ghi.get(t).countDown(); doc.get(t).await(); } catch (InterruptedException e) { throw new RuntimeException(e); } } }';
try {
  const kq: Record<string, unknown> = {};
  for (const b of BAI_BEAN) {
    const x = CHAY[b.ma]; const d = path.join(goc, b.ma); fs.mkdirSync(d); let ma = b.ma_;
    if (b.ma === 'shared') ma = ma.replace('@RestController', '@Component @RestController').replace(/\}\s*$/, '  void loadFromDatabase() { Hen.cho(); }\n}');
    fs.writeFileSync(path.join(d, 'Chay.java'), `${NHAP}\nimport org.springframework.beans.factory.ObjectProvider;\n${ma}\n${x.them ?? ''}\n${b.ma === 'shared' ? HEN : ''}\n${CHUNG}\npublic class Chay { public static void main(String[] a) throws Exception { var c = new AnnotationConfigApplicationContext(); c.register(Cfg.class, ${x.lop}); c.refresh(); ${x.goi} } }`);
    execFileSync(path.join(JAVA, 'bin/javac'), ['-parameters', '-cp', CP.join(':'), '-d', d, path.join(d, 'Chay.java')], { stdio: ['ignore', 'inherit', 'inherit'] });
    const lenh = ['-cp', [d, ...CP].join(':'), 'Chay'];
    if (b.ma !== 'stop') { kq[b.ma] = execFileSync(path.join(JAVA, 'bin/java'), lenh, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim().split('\n'); continue; }
    const giet = (tin: NodeJS.Signals) => new Promise<string[]>((r) => { const c = spawn(path.join(JAVA, 'bin/java'), lenh, { stdio: ['ignore', 'pipe', 'inherit'] }); let chu = ''; let xong = false; c.stdout.on('data', (y) => { chu += y; if (!xong && chu.includes('PID')) { xong = true; c.kill(tin); } }); c.once('close', () => r(chu.trim().split('\n').filter((y) => y && !y.startsWith('PID')))); });
    kq.stop = { SIGTERM: await giet('SIGTERM'), SIGKILL: await giet('SIGKILL') };
  }
  const jdk = /"([\d.]+)"/.exec(execFileSync('sh', ['-c', `"${JAVA}/bin/java" -version 2>&1`], { encoding: 'utf8' }))![1];
  fs.writeFileSync(RA, `${JSON.stringify({ spring: SPRING, java: jdk, bai: kq }, null, 1)}\n`); console.log('đã ghi', RA, 'Spring', SPRING, 'Java', jdk);
} finally { fs.rmSync(goc, { recursive: true, force: true }); }
