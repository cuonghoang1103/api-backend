/**
 * PRO192 · bài "Java từ số 0" — mọi chương trình mẫu và lời giải, tách riêng để chạy kiểm được.
 * Kiểm: node scripts/kiem-java-tu-so-0.mjs (biên dịch + chạy từng cái bằng JDK 21, thêm --release 8, so với `ra`).
 * `loi`: chương trình CỐ Ý sai; `ra` là dòng báo lỗi thật phải xuất hiện.
 */
const r = String.raw;
const v = (ten, code, ra, loi = false) => ({ ten, code: code.replace(/^\n/, '').trimEnd(), ra: ra.replace(/^\n/, '').trimEnd(), loi });

export const VD = {
  hello: v('Hello', r`
public class Hello {
    public static void main(String[] args) {
        System.out.println("Hello, Java!");
    }
}`, 'Hello, Java!'),

  /* 1 — biến */
  bien: v('Variables', r`
public class Variables {
    public static void main(String[] args) {
        String name = "An";
        int age = 19;
        double height = 1.68;
        boolean isStudent = true;

        System.out.println(name + " is " + age);
        System.out.println("Height: " + height);
        System.out.println("Student? " + isStudent);

        age = age + 1;
        System.out.println("Next year: " + age);
    }
}`, `
An is 19
Height: 1.68
Student? true
Next year: 20`),
  chia: v('Division', r`
public class Division {
    public static void main(String[] args) {
        System.out.println(7 / 2);
        System.out.println(7 % 2);
        System.out.println(7 / 2.0);
        System.out.println((double) 7 / 2);
        System.out.println("1" + 2 + 3);
        System.out.println(1 + 2 + "3");
    }
}`, `
3
1
3.5
3.5
123
33`),
  loiKieu: v('WrongType', r`
public class WrongType {
    public static void main(String[] args) {
        int price = 12.5;
        System.out.println(price);
    }
}`, 'incompatible types: possible lossy conversion from double to int', true),
  loiTen: v('WrongName', r`
public class WrongName {
    public static void main(String[] args) {
        int total = 10;
        System.out.println(Total);
    }
}`, 'cannot find symbol', true),
  loiCham: v('NoSemicolon', r`
public class NoSemicolon {
    public static void main(String[] args) {
        int total = 10
        System.out.println(total);
    }
}`, "';' expected", true),
  g1a: v('Rectangle', r`
public class Rectangle {
    public static void main(String[] args) {
        int width = 7;
        int height = 4;
        System.out.println("Area = " + (width * height));
        System.out.println("Perimeter = " + 2 * (width + height));
    }
}`, `
Area = 28
Perimeter = 22`),
  g1b: v('Swap', r`
public class Swap {
    public static void main(String[] args) {
        int a = 5;
        int b = 9;
        int temp = a;
        a = b;
        b = temp;
        System.out.println("a = " + a + ", b = " + b);
    }
}`, 'a = 9, b = 5'),
  g1c: v('Average', r`
public class Average {
    public static void main(String[] args) {
        int x = 7;
        int y = 8;
        int z = 8;
        System.out.println((x + y + z) / 3);
        System.out.println((x + y + z) / 3.0);
    }
}`, `
7
7.666666666666667`),
  g1d: v('ClockTime', r`
public class ClockTime {
    public static void main(String[] args) {
        int total = 3725;
        int hours = total / 3600;
        int minutes = total % 3600 / 60;
        int seconds = total % 60;
        System.out.println(hours + "h " + minutes + "m " + seconds + "s");
    }
}`, '1h 2m 5s'),

  /* 2 — if */
  neu: v('Grade', r`
public class Grade {
    public static void main(String[] args) {
        double score = 6.5;

        if (score >= 8) {
            System.out.println("Good");
        } else if (score >= 5) {
            System.out.println("Pass");
        } else {
            System.out.println("Fail");
        }
    }
}`, 'Pass'),
  vaHoac: v('Ticket', r`
public class Ticket {
    public static void main(String[] args) {
        int age = 20;
        boolean hasTicket = true;

        System.out.println(age >= 18 && hasTicket);
        System.out.println(age < 6 || age > 60);
        System.out.println(!hasTicket);
    }
}`, `
true
false
false`),
  chuoiBang: v('CompareText', r`
public class CompareText {
    public static void main(String[] args) {
        String saved = "java";
        String typed = new String("java");

        System.out.println(saved == typed);
        System.out.println(saved.equals(typed));
    }
}`, `
false
true`),
  g2a: v('EvenOdd', r`
public class EvenOdd {
    public static void main(String[] args) {
        int n = 7;
        if (n % 2 == 0) {
            System.out.println(n + " is even");
        } else {
            System.out.println(n + " is odd");
        }
    }
}`, '7 is odd'),
  g2b: v('MaxOfThree', r`
public class MaxOfThree {
    public static void main(String[] args) {
        int a = 12;
        int b = 30;
        int c = 25;
        int max = a;
        if (b > max) {
            max = b;
        }
        if (c > max) {
            max = c;
        }
        System.out.println("Max = " + max);
    }
}`, 'Max = 30'),
  g2c: v('BusFare', r`
public class BusFare {
    public static void main(String[] args) {
        int age = 65;
        int fare;
        if (age < 6) {
            fare = 0;
        } else if (age <= 18 || age >= 60) {
            fare = 4000;
        } else {
            fare = 8000;
        }
        System.out.println("Fare: " + fare);
    }
}`, 'Fare: 4000'),
  g2d: v('LeapYear', r`
public class LeapYear {
    public static void main(String[] args) {
        int year = 1900;
        boolean leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
        System.out.println(year + " leap? " + leap);
    }
}`, '1900 leap? false'),

  /* 3 — vòng lặp */
  lap: v('CountUp', r`
public class CountUp {
    public static void main(String[] args) {
        int sum = 0;
        for (int i = 1; i <= 4; i++) {
            sum = sum + i;
            System.out.println("i = " + i + ", sum = " + sum);
        }
        System.out.println("Total: " + sum);
    }
}`, `
i = 1, sum = 1
i = 2, sum = 3
i = 3, sum = 6
i = 4, sum = 10
Total: 10`),
  khiMa: v('Saving', r`
public class Saving {
    public static void main(String[] args) {
        int money = 100;
        int weeks = 0;
        while (money < 1000) {
            money = money * 2;
            weeks++;
        }
        System.out.println(weeks + " weeks, money = " + money);
    }
}`, '4 weeks, money = 1600'),
  g3a: v('OneLine', r`
public class OneLine {
    public static void main(String[] args) {
        for (int i = 1; i <= 10; i++) {
            System.out.print(i + " ");
        }
        System.out.println();
    }
}`, '1 2 3 4 5 6 7 8 9 10'),
  g3b: v('SumTo100', r`
public class SumTo100 {
    public static void main(String[] args) {
        int sum = 0;
        for (int i = 1; i <= 100; i++) {
            sum += i;
        }
        System.out.println(sum);
    }
}`, '5050'),
  g3c: v('TimesTable', r`
public class TimesTable {
    public static void main(String[] args) {
        int n = 7;
        for (int i = 1; i <= 10; i++) {
            System.out.println(n + " x " + i + " = " + (n * i));
        }
    }
}`, `
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
7 x 6 = 42
7 x 7 = 49
7 x 8 = 56
7 x 9 = 63
7 x 10 = 70`),
  g3d: v('CountDigits', r`
public class CountDigits {
    public static void main(String[] args) {
        int n = 20261;
        int digits = 0;
        while (n > 0) {
            n = n / 10;
            digits++;
        }
        System.out.println("Digits: " + digits);
    }
}`, 'Digits: 5'),
  g3e: v('Triangle', r`
public class Triangle {
    public static void main(String[] args) {
        for (int row = 1; row <= 4; row++) {
            for (int col = 1; col <= row; col++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}`, `
*
**
***
****`),

  /* 4 — mảng */
  mang: v('Scores', r`
public class Scores {
    public static void main(String[] args) {
        int[] scores = {8, 6, 9, 7};

        System.out.println(scores[0]);
        System.out.println(scores.length);

        scores[1] = 10;
        for (int i = 0; i < scores.length; i++) {
            System.out.println("scores[" + i + "] = " + scores[i]);
        }
    }
}`, `
8
4
scores[0] = 8
scores[1] = 10
scores[2] = 9
scores[3] = 7`),
  mangEach: v('SumScores', r`
public class SumScores {
    public static void main(String[] args) {
        int[] scores = {8, 6, 9, 7};
        int sum = 0;
        for (int s : scores) {
            sum += s;
        }
        System.out.println("Sum = " + sum);
        System.out.println("Average = " + (double) sum / scores.length);
    }
}`, `
Sum = 30
Average = 7.5`),
  loiMang: v('OutOfRange', r`
public class OutOfRange {
    public static void main(String[] args) {
        int[] scores = {8, 6, 9, 7};
        System.out.println(scores[4]);
    }
}`, 'java.lang.ArrayIndexOutOfBoundsException: Index 4 out of bounds for length 4', true),
  g4a: v('Reverse', r`
public class Reverse {
    public static void main(String[] args) {
        int[] a = {3, 1, 4, 1, 5};
        for (int i = a.length - 1; i >= 0; i--) {
            System.out.print(a[i] + " ");
        }
        System.out.println();
    }
}`, '5 1 4 1 3'),
  g4b: v('Highest', r`
public class Highest {
    public static void main(String[] args) {
        int[] a = {-3, -8, -1, -5};
        int max = a[0];
        for (int i = 1; i < a.length; i++) {
            if (a[i] > max) {
                max = a[i];
            }
        }
        System.out.println("Highest = " + max);
    }
}`, 'Highest = -1'),
  g4c: v('CountPass', r`
public class CountPass {
    public static void main(String[] args) {
        double[] scores = {4.5, 7.0, 5.0, 3.0, 9.5};
        int pass = 0;
        for (double s : scores) {
            if (s >= 5) {
                pass++;
            }
        }
        System.out.println(pass + " of " + scores.length + " passed");
    }
}`, '3 of 5 passed'),
  g4d: v('FindName', r`
public class FindName {
    public static void main(String[] args) {
        String[] names = {"An", "Binh", "Chi"};
        String wanted = "Chi";
        int position = -1;
        for (int i = 0; i < names.length; i++) {
            if (names[i].equals(wanted)) {
                position = i;
                break;
            }
        }
        System.out.println("Position: " + position);
    }
}`, 'Position: 2'),

  /* 5 — phương thức */
  ham: v('Methods', r`
public class Methods {
    static int add(int a, int b) {
        return a + b;
    }

    static void greet(String name) {
        System.out.println("Hi " + name);
    }

    public static void main(String[] args) {
        int result = add(3, 4);
        System.out.println(result);
        System.out.println(add(10, result));
        greet("Binh");
    }
}`, `
7
17
Hi Binh`),
  banSao: v('CopyOfValue', r`
public class CopyOfValue {
    static void addTen(int x) {
        x = x + 10;
        System.out.println("inside: " + x);
    }

    public static void main(String[] args) {
        int n = 5;
        addTen(n);
        System.out.println("outside: " + n);
    }
}`, `
inside: 15
outside: 5`),
  loiReturn: v('NoReturn', r`
public class NoReturn {
    static int sign(int n) {
        if (n > 0) {
            return 1;
        }
    }

    public static void main(String[] args) {
        System.out.println(sign(3));
    }
}`, 'missing return statement', true),
  g5a: v('Square', r`
public class Square {
    static int square(int n) {
        return n * n;
    }

    public static void main(String[] args) {
        System.out.println(square(9));
        System.out.println(square(square(2)));
    }
}`, `
81
16`),
  g5b: v('IsEven', r`
public class IsEven {
    static boolean isEven(int n) {
        return n % 2 == 0;
    }

    public static void main(String[] args) {
        for (int i = 1; i <= 6; i++) {
            if (isEven(i)) {
                System.out.print(i + " ");
            }
        }
        System.out.println();
    }
}`, '2 4 6'),
  g5c: v('AverageOf', r`
public class AverageOf {
    static double averageOf(int[] a) {
        if (a.length == 0) {
            return 0;
        }
        int sum = 0;
        for (int x : a) {
            sum += x;
        }
        return (double) sum / a.length;
    }

    public static void main(String[] args) {
        System.out.println(averageOf(new int[] {7, 8, 10}));
        System.out.println(averageOf(new int[] {}));
    }
}`, `
8.333333333333334
0.0`),
  g5d: v('Primes', r`
public class Primes {
    static boolean isPrime(int n) {
        if (n < 2) {
            return false;
        }
        for (int i = 2; i * i <= n; i++) {
            if (n % i == 0) {
                return false;
            }
        }
        return true;
    }

    public static void main(String[] args) {
        int count = 0;
        for (int i = 1; i <= 50; i++) {
            if (isPrime(i)) {
                count++;
            }
        }
        System.out.println("Primes up to 50: " + count);
    }
}`, 'Primes up to 50: 15'),
};
