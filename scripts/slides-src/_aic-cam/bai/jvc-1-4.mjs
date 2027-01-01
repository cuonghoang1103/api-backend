export const title = 'Garbage collection and GC logs';
export const pages = [
  ["cover", "Why is the heap still full?", "Follow a request that survives garbage collection."],
  ["path", "A live path keeps data in memory.", "GC root", "Cache", "Request data", "Follow strong references."],
  ["code", "The cache has room for many requests.", "static final Object[][] RING = new Object[20_000][];", "Old entries can be replaced."],
  ["code", "This run keeps one request in every 2000.", "java -Xmx96m -Xlog:gc 01-the-he.java 2000", "Read the first pause."],
  ["bars", "The first pause frees most of the used space.", "Before", "23M", "After", "5M", "The heap capacity is 96M."],
  ["regions", "G1 moves survivors out of selected regions.", "Select regions", "Copy live objects", "Reuse space", "Other regions can wait."],
  ["code", "Change only how often requests stay in memory.", "java -Xmx96m -Xlog:gc 01-the-he.java 2", "Keep every other request."],
  ["guess", "Predict what happens at GC(19).", "The heap holds 93M before collection.", "Most space returns", "Almost nothing returns"],
  ["bars", "Heap use barely falls during this pause.", "Before", "93M", "After", "92M", "G1 reports an evacuation failure."],
  ["path", "A full collection follows two failed moves here.", "GC(19)\n93M to 92M", "GC(20)\n96M to 96M", "GC(21)\n96M to 24M", "Read events in order."],
  ["pairs", "Collectors move live objects at different times.", "G1", "During a pause", "ZGC and Shenandoah", "While tasks run", "Compare pause times too."],
  ["bars", "A pause goal is no guarantee.", "Target", "5 ms", "Longest pause", "17.2 ms", "Check the log before promising a limit."],
  ["interview", "Can a weak reference keep an object alive?", "Interview • Only a weak link remains.", "A weak link alone cannot."],
  ["pairs", "Choose a reference for the job.", "Soft reference", "Reuse if available", "Phantom reference", "Receive a notice", "Check the queue."],
  ["practice", "Compare both runs of the same program.", "Change only k", "Mark each pause", "Compare space left afterward"],
  ["recap", "Read a collection in four steps.", "Trace live paths", "Find the collector", "Compare heap use", "Check pause time"],
];
