/**
 * Lõi mô phỏng bean của Spring: vòng đời, vật thế thân (proxy), prototype trong singleton, trường dùng chung, tắt máy. Mỗi bài là một đoạn Java chạy được;
 * `scripts/lab-bean-that.mts` chạy đúng những đoạn đó bằng Spring thật và ghi console vào bean-that.json, `bean.test.ts` so từng dòng.
 */
import type { Hai } from './js';

export interface VatB { ten: string; truong: [string, string][]; /** Có vật thế thân đứng ngoài. */ boc?: boolean; mat?: boolean; ghi?: Hai }
/** dong: dòng đang chạy ⇒ ai đang ở đó ('' = chỉ một luồng). */
export interface AnhB { dong: Record<number, string>; vat: VatB[]; ra: string[]; goi: Hai | null; bat: string | null; ev: Hai }
export interface BaiB { ma: string; ten: Hai; ma_: string; hoi: Hai; dap: Hai[]; dung: number; tot?: boolean; anh: AnhB[] }

type S = Partial<Omit<AnhB, 'ev' | 'ra'>> & { in?: string | string[]; xoaRa?: boolean };
/** Dựng dãy ảnh: thứ gì không nhắc tới thì giữ nguyên từ bước trước (trừ dòng đang chạy, lời gọi và vật đang sáng). */
function day(buoc: [Hai, S?][]): AnhB[] {
  let vat: VatB[] = []; let ra: string[] = [];
  return buoc.map(([ev, s = {}]) => { vat = s.vat ?? vat; ra = [...(s.xoaRa ? [] : ra), ...(s.in ? [s.in].flat() : [])]; return { dong: s.dong ?? {}, vat, ra, goi: s.goi ?? null, bat: s.bat ?? null, ev }; });
}
const V = (ten: string, truong: [string, string][] = [], them: Partial<VatB> = {}): VatB => ({ ten, truong, ...them });
const SO = V('PhoneBook');
/** Đuôi tên lớp mà Spring đặt cho vật thế thân. */
export const DUOI_PROXY = '$$SpringCGLIB$$0';

export const BAI_BEAN: readonly BaiB[] = [
  {
    ma: 'start', ten: ['A bean is born', 'Một bean ra đời'], tot: true, hoi: ['The constructor prints the field phoneBook. What appears on the console?', 'Constructor in trường phoneBook ra màn hình. Console hiện gì?'], dap: [['PhoneBook', 'PhoneBook'], ['null', 'null'], ['an error', 'một lỗi']], dung: 1,
    ma_: `@Service
class SmsGateway {
  @Autowired PhoneBook phoneBook;

  SmsGateway() {
    System.out.println("constructor: " + phoneBook);
  }

  @PostConstruct void open() {
    System.out.println("open: " + phoneBook);
  }

  @Transactional void send() {
    System.out.println("send: " + phoneBook);
  }
}`,
    anh: day([
      [['The application starts. Spring has read the classes and knows: SmsGateway needs a PhoneBook. That one is already built.', 'Ứng dụng khởi động. Spring đã đọc các lớp và biết: SmsGateway cần một PhoneBook. Cái đó đã dựng xong.'], { vat: [SO], bat: 'PhoneBook' }],
      [['Step 1, the constructor. A plain Java object is made. Spring has had no chance yet to put anything into it, so the field is still null.', 'Bước 1, constructor. Một đối tượng Java bình thường được tạo ra. Spring chưa kịp đặt gì vào trong, nên trường này vẫn là null.'], { dong: { 5: '', 6: '' }, vat: [SO, V('SmsGateway', [['phoneBook', 'null']])], bat: 'SmsGateway', in: 'constructor: null' }],
      [['Step 2, injection. Only now does Spring fill the field.', 'Bước 2, tiêm phụ thuộc. Tới giờ Spring mới điền vào trường đó.'], { dong: { 3: '' }, vat: [SO, V('SmsGateway', [['phoneBook', 'PhoneBook']])], bat: 'SmsGateway' }],
      [['Step 3, @PostConstruct. Everything is in place. This is where work that needs the dependencies belongs: open a connection, load a file.', 'Bước 3, @PostConstruct. Mọi thứ đã đủ chỗ. Việc gì cần tới phụ thuộc thì đặt ở đây: mở kết nối, nạp tệp.'], { dong: { 9: '', 10: '' }, bat: 'SmsGateway', in: 'open: PhoneBook' }],
      [['Step 4, the stand-in. The class has @Transactional, so Spring puts a second object in front of it. Everybody who asks for SmsGateway gets the stand-in, not your object.', 'Bước 4, vật thế thân. Lớp này có @Transactional nên Spring đặt một đối tượng thứ hai đứng trước nó. Ai xin SmsGateway thì nhận vật thế thân, không phải đối tượng của bạn.'], { dong: { 13: '' }, vat: [SO, V('SmsGateway', [['phoneBook', 'PhoneBook']], { boc: true })], bat: 'proxy' }],
      [['Somebody calls send(). The call meets the stand-in first, and it opens a transaction.', 'Có người gọi send(). Lời gọi gặp vật thế thân trước, và nó mở giao dịch.'], { goi: ['gateway.send()', 'gateway.send()'], bat: 'proxy', in: 'BEGIN' }],
      [['Then your method runs.', 'Rồi phương thức của bạn chạy.'], { dong: { 13: '', 14: '' }, goi: ['gateway.send()', 'gateway.send()'], bat: 'SmsGateway', in: 'send: PhoneBook' }],
      [['On the way back the stand-in closes the transaction.', 'Trên đường về, vật thế thân đóng giao dịch.'], { goi: ['gateway.send()', 'gateway.send()'], bat: 'proxy', in: 'COMMIT' }],
      [['Constructor, injection, @PostConstruct, stand-in. If you take PhoneBook as a constructor parameter, steps 1 and 2 become one, and the null at the beginning is gone.', 'Constructor, tiêm, @PostConstruct, vật thế thân. Nếu nhận PhoneBook qua tham số của constructor thì bước 1 và 2 nhập làm một, và số null lúc đầu không còn nữa.'], {}],
    ]),
  },
  {
    ma: 'proto', ten: ['Prototype inside a singleton', 'Prototype trong singleton'], hoi: ['Cart is a prototype: a new one each time. Two customers call mine(), one after the other. Which cart numbers do they get?', 'Cart là prototype: mỗi lần một cái mới. Hai khách lần lượt gọi mine(). Họ nhận giỏ số mấy?'], dap: [['1 and 2', '1 và 2'], ['1 and 1', '1 và 1']], dung: 1,
    ma_: `@Component @Scope("prototype")
class Cart {
  static int count;
  final int id = ++count;
}

@Service
class Shop {
  final Cart cart;
  final ObjectProvider<Cart> carts;

  Shop(Cart cart, ObjectProvider<Cart> carts) {
    this.cart = cart;
    this.carts = carts;
  }
  int mine()  { return cart.id; }
  int fresh() { return carts.getObject().id; }
}`,
    anh: day([
      [['Shop has no scope written on it, so it is a singleton: one single object for the whole application.', 'Shop không ghi scope nên là singleton: cả ứng dụng chỉ có một đối tượng.'], { dong: { 7: '' } }],
      [['Spring builds the Shop. For the constructor it needs a Cart, so it makes one: number 1.', 'Spring dựng Shop. Constructor cần một Cart nên Spring tạo ra một cái: số 1.'], { dong: { 4: '' }, vat: [V('Cart', [['id', '1']])], bat: 'Cart' }],
      [['The constructor runs. It runs once in the life of the application, and cart 1 is put into the field for good.', 'Constructor chạy. Cả đời ứng dụng nó chỉ chạy một lần, và giỏ số 1 nằm lại trong trường đó.'], { dong: { 12: '', 13: '' }, vat: [V('Cart', [['id', '1']]), V('Shop', [['cart', 'Cart 1']])], bat: 'Shop' }],
      [['The first customer. The field says: cart 1.', 'Khách thứ nhất. Trường ghi: giỏ 1.'], { dong: { 16: '' }, goi: ['shop.mine()', 'shop.mine()'], bat: 'Shop', in: 'mine: 1' }],
      [['The second customer gets cart 1 as well. Nobody asked Spring for a new one: the method only reads the field.', 'Khách thứ hai cũng nhận giỏ 1. Không ai xin Spring cái mới cả: phương thức chỉ đọc trường có sẵn.'], { dong: { 16: '' }, goi: ['shop.mine()', 'shop.mine()'], bat: 'Shop', in: 'mine: 1' }],
      [['fresh() asks Spring at every call. Now a new cart really is made.', 'fresh() hỏi Spring ở mỗi lần gọi. Giờ mới thật sự có giỏ mới.'], { dong: { 4: '', 17: '' }, goi: ['shop.fresh()', 'shop.fresh()'], vat: [V('Cart', [['id', '1']]), V('Cart ', [['id', '2']]), V('Shop', [['cart', 'Cart 1']])], bat: 'Cart ', in: 'fresh: 2' }],
      [['And another one.', 'Thêm một cái nữa.'], { dong: { 4: '', 17: '' }, goi: ['shop.fresh()', 'shop.fresh()'], vat: [V('Cart', [['id', '1']]), V('Cart ', [['id', '2']]), V('Cart  ', [['id', '3']]), V('Shop', [['cart', 'Cart 1']])], bat: 'Cart  ', in: 'fresh: 3' }],
      [['Prototype means: a new object each time somebody asks Spring. A constructor asks once. If you need a new one at every use, ask at every use, with ObjectProvider.', 'Prototype nghĩa là: mỗi lần có người xin Spring thì có đối tượng mới. Constructor chỉ xin một lần. Cần cái mới ở mỗi lần dùng thì hãy xin ở mỗi lần dùng, bằng ObjectProvider.'], {}],
    ]),
  },
  {
    ma: 'shared', ten: ['One field for everybody', 'Một trường cho mọi người'], hoi: ['Lan and Minh open their profile at the same moment. What does Lan get to see?', 'Lan và Minh mở trang cá nhân cùng một lúc. Lan thấy trang của ai?'], dap: [['Lan’s profile', 'Trang của Lan'], ['Minh’s profile', 'Trang của Minh']], dung: 1,
    ma_: `@RestController
class Profile {
  String student;

  String me(String name) {
    student = name;
    loadFromDatabase();
    return name + " sees " + student;
  }
}`,
    anh: day([
      [['One Profile object serves all requests. Each request runs in its own thread, but the field student exists only once.', 'Một đối tượng Profile phục vụ mọi request. Mỗi request chạy trong một luồng riêng, nhưng trường student chỉ có một.'], { dong: { 3: '' }, vat: [V('Profile', [['student', 'null']])], bat: 'Profile' }],
      [['Lan’s request writes her name into the field.', 'Request của Lan ghi tên Lan vào trường.'], { dong: { 6: 'Lan' }, vat: [V('Profile', [['student', '"Lan"']])], bat: 'Profile' }],
      [['Lan waits for the database, for about 50 thousandths of a second.', 'Lan chờ cơ sở dữ liệu, chừng 50 phần nghìn giây.'], { dong: { 7: 'Lan' } }],
      [['In that time Minh’s request arrives, in another thread. It writes into the very same field.', 'Trong lúc đó request của Minh tới, ở một luồng khác. Nó ghi vào đúng trường đó.'], { dong: { 7: 'Lan', 6: 'Minh' }, vat: [V('Profile', [['student', '"Minh"']])], bat: 'Profile' }],
      [['Both of them wait now.', 'Giờ cả hai cùng chờ.'], { dong: { 7: 'Lan, Minh' } }],
      [['Lan goes on and reads the field. Her own name is no longer there.', 'Lan chạy tiếp và đọc trường. Tên của Lan không còn ở đó nữa.'], { dong: { 8: 'Lan', 7: 'Minh' }, bat: 'Profile', in: 'Lan sees Minh' }],
      [['Minh reads the field too. For him it happens to be right.', 'Minh cũng đọc trường. Với Minh thì tình cờ đúng.'], { dong: { 8: 'Minh' }, bat: 'Profile', in: 'Minh sees Minh' }],
      [['When you test alone, this never shows. The cure is one word: make student a local variable, String student = name; inside the method. Then each thread has its own.', 'Tự thử một mình thì không bao giờ thấy lỗi này. Chữa rất ngắn: để student thành biến cục bộ, String student = name; ngay trong phương thức. Khi đó mỗi luồng có một cái riêng.'], {}],
    ]),
  },
  {
    ma: 'proxy', ten: ['Past the stand-in', 'Đi vòng qua vật thế thân'], hoi: ['Somebody calls placeAll(), and placeAll() calls place(), which has @Transactional. Does the second place() run in a transaction?', 'Có người gọi placeAll(), rồi placeAll() gọi place(), phương thức có @Transactional. Lần place() này có chạy trong giao dịch không?'], dap: [['yes', 'có'], ['no', 'không']], dung: 1,
    ma_: `@Service
class OrderService {

  void placeAll() {
    place();
  }

  @Transactional void place() {
    System.out.println("save the order");
  }
}`,
    anh: day([
      [['Because of @Transactional, a stand-in is in front of the real OrderService. Others only know the stand-in.', 'Vì có @Transactional nên trước OrderService thật có một vật thế thân. Bên ngoài chỉ biết vật thế thân.'], { dong: { 8: '' }, vat: [V('OrderService', [], { boc: true })], bat: 'proxy' }],
      [['First the normal way: place() is called from outside. The stand-in sees the annotation and opens a transaction.', 'Trước hết là đường bình thường: place() được gọi từ bên ngoài. Vật thế thân thấy annotation nên mở giao dịch.'], { goi: ['orders.place()', 'orders.place()'], bat: 'proxy', in: 'BEGIN' }],
      [['Your code runs inside the transaction.', 'Mã của bạn chạy trong giao dịch.'], { dong: { 8: '', 9: '' }, goi: ['orders.place()', 'orders.place()'], bat: 'OrderService', in: 'save the order' }],
      [['The stand-in closes it.', 'Vật thế thân đóng giao dịch lại.'], { goi: ['orders.place()', 'orders.place()'], bat: 'proxy', in: 'COMMIT' }],
      [['Now placeAll(). There is no annotation on it, so the stand-in just passes the call on.', 'Giờ tới placeAll(). Nó không có annotation nên vật thế thân chỉ chuyển lời gọi vào trong.'], { goi: ['orders.placeAll()', 'orders.placeAll()'], bat: 'proxy' }],
      [['Inside, place() really means this.place(). And this is your own object. The call does not go out to the stand-in and back in again.', 'Ở bên trong, place() thật ra là this.place(). Mà this là chính đối tượng của bạn. Lời gọi không đi ra ngoài gặp vật thế thân rồi mới vào lại.'], { dong: { 4: '', 5: '' }, goi: ['this.place()', 'this.place()'], bat: 'OrderService' }],
      [['The order is saved, with no BEGIN and no COMMIT. If a second step fails now, nothing is rolled back.', 'Đơn hàng được lưu mà không có BEGIN, không có COMMIT. Nếu bước sau hỏng thì không có gì được hoàn lại.'], { dong: { 8: '', 9: '' }, goi: ['this.place()', 'this.place()'], bat: 'OrderService', in: 'save the order' }],
      [['Annotations like @Transactional, @Async and @Cacheable only work on calls that come through the stand-in. Put @Transactional on placeAll() too, or move place() into another bean.', 'Những annotation như @Transactional, @Async, @Cacheable chỉ có tác dụng với lời gọi đi qua vật thế thân. Hãy đặt @Transactional lên cả placeAll(), hoặc chuyển place() sang một bean khác.'], {}],
    ]),
  },
  {
    ma: 'stop', ten: ['Switched off, or killed', 'Tắt đàng hoàng, hay bị giết'], hoi: ['Two lines are waiting in the memory. The process is ended with kill −9. How many lines are saved?', 'Trong bộ nhớ đang có hai dòng chờ ghi. Tiến trình bị kết thúc bằng kill −9. Mấy dòng được lưu lại?'], dap: [['2', '2'], ['0', '0']], dung: 1,
    ma_: `@Service
class LogBuffer {
  List<String> waiting = new ArrayList<>();

  void add(String line) { waiting.add(line); }

  @PreDestroy void flush() {
    System.out.println("saved " + waiting.size() + " lines");
  }
}`,
    anh: day([
      [['LogBuffer collects lines and writes them all at once, at the end.', 'LogBuffer gom các dòng lại rồi ghi một lượt, vào lúc cuối.'], { dong: { 3: '' }, vat: [V('LogBuffer', [['waiting', '[]']])], bat: 'LogBuffer' }],
      [['Two lines come in.', 'Có hai dòng tới.'], { dong: { 5: '' }, goi: ['buffer.add(…) ×2', 'buffer.add(…) ×2'], vat: [V('LogBuffer', [['waiting', '["a", "b"]']])], bat: 'LogBuffer' }],
      [['First the polite way: Ctrl+C, docker stop, or kill without a number. The process gets a signal and Spring closes down in order.', 'Trước hết là cách lịch sự: Ctrl+C, docker stop, hoặc kill không kèm số. Tiến trình nhận tín hiệu và Spring đóng cửa theo thứ tự.'], { goi: ['kill <pid>', 'kill <pid>'] }],
      [['@PreDestroy runs, and the two lines are saved.', '@PreDestroy chạy, hai dòng được lưu.'], { dong: { 7: '', 8: '' }, bat: 'LogBuffer', in: 'saved 2 lines' }],
      [['The bean is gone, the process ends.', 'Bean không còn, tiến trình kết thúc.'], { vat: [V('LogBuffer', [['waiting', '["a", "b"]']], { mat: true })] }],
      [['The same once more: a new start, two lines in the memory.', 'Làm lại lần nữa: khởi động mới, hai dòng trong bộ nhớ.'], { dong: { 5: '' }, goi: ['buffer.add(…) ×2', 'buffer.add(…) ×2'], vat: [V('LogBuffer', [['waiting', '["a", "b"]']])], bat: 'LogBuffer', xoaRa: true }],
      [['kill −9. The operating system takes the process away at once. Java is not asked, Spring is not asked, flush() does not run.', 'kill −9. Hệ điều hành lấy tiến trình đi ngay lập tức. Không hỏi Java, không hỏi Spring, flush() không chạy.'], { goi: ['kill -9 <pid>', 'kill -9 <pid>'], vat: [V('LogBuffer', [['waiting', '["a", "b"]']], { mat: true })] }],
      [['The console stays empty: both lines are lost. The same happens when the memory runs out and the container is killed. So never leave anything important to @PreDestroy alone.', 'Console trống trơn: cả hai dòng đều mất. Hết bộ nhớ rồi container bị giết cũng y như vậy. Vì vậy đừng bao giờ chỉ trông vào @PreDestroy cho việc quan trọng.'], {}],
    ]),
  },
];
