export const title = 'The JIT compiler';
export const pages = [
  ["cover", "Why does Java get faster?", "Watch the same method warm up."],
  ["path", "HotSpot spends more effort on busy methods.", "Run bytecode", "Count calls", "Compile hot code", "Machine code lives in memory."],
  ["code", "One small method runs many times.", "static int binhPhuongLe(int x) {\n    return (x * x) ^ (x >>> 3);\n}", "Each round makes 20,000 calls."],
  ["guess", "Predict the time per call in round ten.", "Round one took 26.54 ns per call.", "About the same", "Much shorter"],
  ["bars", "The same work takes less time after warm-up.", "Round 1", "26.54 ns", "Round 10", "2.30 ns", "Compare time per call."],
  ["code", "Record compilation beside the timing results.", "java -XX:+PrintCompilation 01-nong-len.java 2>do.txt >comp.txt", "Match the timestamps."],
  ["pairs", "Two compilers work on the same method.", "315 ms", "C1 at level 2", "329 ms", "C2 at level 4", "Follow binhPhuongLe."],
  ["pairs", "A running loop can switch to compiled code.", "Ordinary entry", "Method start", "% in the log", "Inside a loop", "Look for the offset."],
  ["path", "Inlining brings small operations into the caller.", "Call bien", "Use x * 3 + 7", "Optimize together", "The call can disappear."],
  ["shapes", "New input can break a useful guess.", "Squares only", "Circles too", "Leave optimized code", "HotSpot can compile again."],
  ["mistake", "Unused results can make a test misleading.", "Discard result", "Work may vanish", "Use result", "Check the answer", "Measure with JMH."],
  ["interview", "Why can the first request be slow?", "Interview • Consider a fresh JVM.", "Hot methods still need runtime data."],
  ["practice", "Match timing changes to the compiler log.", "Run NongLen", "Find both levels", "Compare early and late rounds"],
  ["recap", "Explain speed changes in four steps.", "Count calls", "Compile hot methods", "Check assumptions", "Measure after warm-up"],
];
