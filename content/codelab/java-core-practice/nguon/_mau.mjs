import { lesson } from './_bai.mjs';
import { q } from './_chung.mjs';

export function exercise(kind, minutes, title, story, task, cases, roles, files, wrong, reason, steps, trap, other, caution, options={}) {
  const [file, from, to] = wrong;
  const [first, second, third, last] = steps;
  return lesson(kind, minutes, title, task, cases, files, [file+'.java',from,to],
    [first,second,third], trap, other, {...options, roles, info:[story,reason,last,caution]});
}
export function quick(title, story, task, cases, name, role, driver, source, wrong, reason, steps, trap, other, caution, options={}) {
  const main = `import java.util.Scanner;

public class Main {
    public static void main(String[] args) throws Exception {
        Scanner in = new Scanner(System.in);
${driver}
    }
}`;
  const kind = options.kind ?? 'a';
  return exercise(kind, 8, title, story, task, cases, {[name]:role}, {'Main.java':main,[name+'.java']:source}, [name,...wrong], reason, steps, trap, other, caution, options);
}
export function quiz(title, context, body, wrong, sample, one, two, trap, alternative, members='') {
  return q(title, context, body, wrong, one+' / '+two, trap, alternative, {members,sample});
}
export function check(title, story, task, cases, type, contract, methods, tests, wrong, reason, steps, trap, other, caution) {
  const main = `import java.util.Scanner;

public class Main {
${methods}

    public static void main(String[] args) {
        int seed = new Scanner(System.in).nextInt();
        for (${type} candidate : new ${type}[]{Main::good, Main::first, Main::second, Main::third}) {
            System.out.println(Checks.accept(candidate, seed) ? "PASS" : "FAIL");
        }
    }
}`;
  return exercise('e', 18, title, story, task, cases, {[type]:'khai báo phép thử~declares the operation'},
    {'Main.java':main,[type+'.java']:'interface '+type+' {\n    '+contract+';\n}', 'Checks.java':`final class Checks {
    static boolean accept(${type} candidate, int seed) {
        //>> return true;
${tests}
        //<<
    }
}`}, ['Checks',...wrong],reason,steps,trap,other,caution);
}
export function ticket(title, story, task, cases, name, role, main, source, wrong, reason, steps, trap, other, caution, summary) {
  return exercise('f', 24, title, story, task, cases, {[name]:role}, {'Main.java':main,[name+'.java']:source}, [name,...wrong],reason,steps,trap,other,caution,{extra:summary});
}
