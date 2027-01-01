export const title = 'Memory and object layout';
export const pages = [
  ["cover", "Where does Java put your data?", "Follow a call and measure an empty object."],
  ["shared", "Threads have private stacks and share the heap.", "Thread A", "Stack A", "Thread B", "Stack B", "Shared heap object"],
  ["stack", "A call adds a frame above its caller.", "Before calling c", "a/b", "Inside c", "b/c", "Look at the top two frames."],
  ["code", "The product needs storage.", "static int tinhStatic(int a, int b) {\n    int t = a * b;\n    return t + 1;\n}", "Track t."],
  ["code", "Inspect the method with javap.", "javap -c -p -l build/Khung.class", "Find the load and store instructions."],
  ["pairs", "Local slots and stack space serve different jobs.", "3 local slots", "a, b, t", "2 stack units", "Input pair", "Check tinhStatic."],
  ["pairs", "HotSpot keeps class details outside the heap.", "Java objects", "Heap", "Class metadata", "Metaspace", "Check both when memory runs low."],
  ["guess", "Predict the size of an empty object.", "The header takes 12 bytes here.", "12 bytes", "16 bytes"],
  ["memory", "Padding brings the empty object to 16 bytes.", "Empty", "12 header/4 pad", "One int", "12 header/4 int", "Both fit in 16 bytes."],
  ["memory", "A long starts at the next aligned address.", "One int", "12 header/4 int", "One long", "12 header/4 pad/8 long", "Start at zero."],
  ["pairs", "More heap can widen references.", "31g heap limit", "4 bytes per reference", "32g heap limit", "8 bytes per reference", "Check compression first."],
  ["interview", "Why can one more field cost nothing extra?", "Interview • Add an int here.", "It fills the empty space."],
  ["practice", "Check object sizes on your JVM.", "Run 01-bo-cuc.java", "Compare Trong and MotInt", "Find the offset of MotLong.a"],
  ["recap", "Account for memory in four places.", "Call frames", "Heap objects", "Class metadata", "Padding inside objects"],
];
