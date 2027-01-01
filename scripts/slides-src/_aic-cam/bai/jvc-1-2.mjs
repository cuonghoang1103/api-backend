export const title = 'Class loading and initialization';
export const pages = [
  ["cover", "When does a class wake up?", "Follow a static field from parent to child."],
  ["chain", "A loader normally asks its parent first.", "Application", "Platform", "Bootstrap", "Follow the request up the chain."],
  ["code", "Ask each class who loaded it.", "ClassLoader l = c.getClassLoader();", "What will String report?"],
  ["pairs", "A null result can mean the bootstrap loader.", "String", "Bootstrap", "Compiled BaBoNap", "Application", "Check how you launched the program."],
  ["path", "Loading and initialization happen at different stages.", "Load", "Link", "Initialize", "Static setup runs in the last stage."],
  ["code", "These fields get their values in different ways.", "static final int HANG = 7;\nstatic int dem = demThat(\"Mon.dem\");", "Both belong to Mon."],
  ["pairs", "Reading the constant skips class setup.", "Mon.HANG", "Use 7 directly", "Mon.dem", "Read a field", "The compiler copies the constant."],
  ["guess", "Which classes run their setup now?", "Read MonCon.dem before creating a child.", "Mon alone", "Mon and MonCon"],
  ["path", "Only the class that declares dem starts up.", "MonCon.dem", "Declared in Mon", "Initialize Mon", "The child waits."],
  ["pairs", "A new child starts where setup left off.", "Earlier field read", "Mon is ready", "new MonCon()", "Initialize MonCon", "The parent stays ready."],
  ["mistake", "Matching names can hide different types.", "Application loader", "Original Tien", "Plugin loader", "Separate Tien", "A cast can fail."],
  ["interview", "Why can an old plugin stay in memory?", "Interview • Follow a live thread.", "Its context loader can keep classes alive."],
  ["practice", "Check the order in the BaPha log.", "Compile BaPha", "Trace loading and setup", "Find Mon before MonCon"],
  ["recap", "Trace a class in four steps.", "Identify its loader", "Check the stage", "Find the field owner", "Trace live references"],
];
