export const title = 'Bytecode and javap';
export const pages = [
  ["cover", "What does the JVM run?", "Follow a small sum from Java to bytecode."],
  ["path", "The compiler turns source into instructions.", "Mau.java", "javac", "Mau.class", "The JVM reads the class file."],
  ["pairs", "The file records its target version.", "Java 8", "Major 52", "Java 21", "Major 65", "Check the runtime before launch."],
  ["path", "A number can identify a method.", "invokevirtual #24", "Methodref\n#8.#25", "Mau.cong\n(II)I", "Look inside the constant pool."],
  ["code", "This method doubles a sum.", "int cong(int a, int b) {\n    int c = a + b;\n    return c * 2;\n}", "Track c."],
  ["code", "Use javap to see the instructions.", "javap -c -p -cp build Mau\n0: iload_1\n1: iload_2\n2: iadd\n3: istore_3", "Find the method named cong."],
  ["stack", "Each load adds a value to the stack.", "After iload_1", "3", "After iload_2", "3/4", "Read from the bottom up."],
  ["guess", "Predict the stack just after iadd.", "What stays on the stack?", "Only 7", "Both 7 and 4"],
  ["stack", "Addition replaces both inputs with one sum.", "Before iadd", "3/4", "After iadd", "7", "The old values leave the stack."],
  ["path", "The method saves the sum before doubling it.", "Store 7", "Load 7 and 2", "Return 14", "Follow slot 3."],
  ["mistake", "A newer class can fail before main starts.", "Major 69", "Java 21 rejects it", "Major 65", "Version check passes", "Check the target."],
  ["interview", "How can one file run on different systems?", "Interview • What stays the same?", "Bytecode stays the same across compatible JVMs."],
  ["practice", "Trace the method without running it first.", "Draw the stack", "Step through cong", "Check with the mini JVM"],
  ["recap", "Follow four clues through a class file.", "Check the version", "Look up names", "Trace the stack", "Read the return value"],
];
