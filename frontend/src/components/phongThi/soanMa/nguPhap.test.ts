import assert from 'node:assert/strict';
import test from 'node:test';
import { canLe, loiNgoac } from './nguPhap';

test('kiểm ngoặc: bỏ qua chuỗi và chú thích, báo đúng chỗ', () => {
  assert.deepEqual(loiNgoac('int main() { printf("}"); /* } */ return 0; } // }', 'c'), []);
  assert.deepEqual(loiNgoac("s = '''(''' # )\nprint(1)", 'python'), []);
  assert.equal(loiNgoac('if (a { }', 'java').length, 1);
  assert.equal(loiNgoac('System.out.println("abc);\nint x;', 'java')[0].tai, 19);
  assert.equal(loiNgoac("SELECT 'a''b' -- (", 'sql').length, 0);
});
test('căn lề theo ngoặc, không đổi nội dung, chạy lại không đổi nữa', () => {
  const r = canLe('class A {\nvoid f() {\n        if (x) {\ny();\n}\n}\n   #define X\n}', 4);
  assert.equal(r, 'class A {\n    void f() {\n        if (x) {\n            y();\n        }\n    }\n#define X\n}');
  assert.equal(canLe(r, 4), r);
  assert.equal(canLe('a {\n/* x\n   y */\nb\n}', 2), 'a {\n  /* x\n   y */\n  b\n}');
});
