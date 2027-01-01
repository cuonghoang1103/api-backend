export const title = 'Checking Java sources';
export const pages = [
  ["cover", "Can you trust one Java run?", "Two equal numbers can lead to different answers."],
  ["pairs", "Pick the source that answers your question.", "Language rules", "JLS", "Machine instructions", "JVMS", "Start with the question."],
  ["path", "Find the source for your own JDK.", "java.home", "src.zip", "HashMap.java", "Match the version you run."],
  ["code", "These limits work together in HashMap.", "static final int TREEIFY_THRESHOLD = 8;\nstatic final int MIN_TREEIFY_CAPACITY = 64;", "Check the table size too."],
  ["bucket", "A crowded bucket can trigger different changes.", "16 buckets", "Grow to 32", "64 buckets", "Build a tree", "Follow the ninth colliding key."],
  ["code", "Java wraps each number in an Integer.", "Integer a = 127, b = 127;\nInteger c = 128, d = 128;", "Which pairs share objects?"],
  ["guess", "Predict the result on the default JDK 21.", "Which test returns true?", "Only a == b", "Both tests"],
  ["same", "Both variables point to the same object.", "a", "b", "127", "The language guarantees this for these constants."],
  ["split", "The default run gives 128 two separate objects.", "c", "d", "128", "The values still match."],
  ["code", "A larger cache changes the result.", "java -XX:AutoBoxCacheMax=1000 IntegerCacheThu.java", "Watch what happens to 128 and 1000."],
  ["mistake", "Equal values can have different identities.", "Compare with ==", "May fail", "Use equals", "Values match", "Choose what you mean."],
  ["interview", "Can a delivered feature still disappear?", "Interview • What did JEP 430 deliver?", "A preview in JDK 21"],
  ["practice", "Check a claim on your own machine.", "Run IntegerCacheThu.java", "Change the cache limit", "Compare with JLS §5.1.7"],
  ["recap", "Use four checks before trusting a claim.", "Match the JDK", "Read the rule", "Inspect the code", "Vary one setting"],
];
