export const title = " Performance & right-sized realistic data";
export const pages = [
  ["cover","How fast is the booking service under load?","Sort a sample, calculate p95 and keep the slowest requests visible in your report."],
  ["sheet","Two data sets serve different purposes","A small demo cannot represent a busy service.","Sample/Labs or resources/Bookings","Demo/About 20/30","Load test/50/10000"],
  ["timeline","People notice delays at different scales","Choose a measurable target before testing.","Response time · examples","100 ms/Feels instant","1 second/Keeps focus","Over 10 seconds/May leave"],
  ["form","Start with a sorted sample","The first group has the same response time.","1","100 requests · lesson example","Ranks 1–95/50 ms each","Ranks 96–100/10000 ms each","Rank 95/100 × 95% = 95 · 50 ms","Rank 96/10000 ms"],
  ["form","The last five requests are much slower","Both groups account for all one hundred requests.","2","100 requests · lesson example","Ranks 1–95/50 ms each","Ranks 96–100/10000 ms each","Rank 95/100 × 95% = 95 · 50 ms","Rank 96/10000 ms"],
  ["guess","What is p95 in this sample?","Use the nearest rank for one hundred requests.","50 ms","547.5 ms","10000 ms"],
  ["form","A gives the value at rank 95","The mean uses every duration.","3","100 requests · lesson example","Ranks 1–95/50 ms each","Ranks 96–100/10000 ms each","Rank 95/100 × 95% = 95 · 50 ms","Rank 96/10000 ms"],
  ["form","The next rank jumps to ten seconds","A good p95 can coexist with very slow requests.","4","100 requests · lesson example","Ranks 1–95/50 ms each","Ranks 96–100/10000 ms each","Rank 95/100 × 95% = 95 · 50 ms","Rank 96/10000 ms"],
  ["ledger","The mean is 547.5 milliseconds","Five slow requests dominate the total time.","0","Mean · milliseconds","Fast group:95 × 50 = 4750","Slow group:5 × 10000 = 50000","Total:4750 + 50000 = 54750","Mean:54750 ÷ 100 = 547.5"],
  ["split","A page can trigger many database reads","Count queries for the same twenty rows.","Expected pattern","Warning sign","One page/One page","1 or 2 queries/21 or 41 queries","Shared lookup/Repeated lookups"],
  ["sheet","Five checks narrow the search","Measure the bottleneck before adding a cache.","Area/Inspect","Pagination/Page size","Queries/Repeated reads","Index/Execution plan","Screen/Images and scripts","Resources/Memory and connections"],
  ["source","The plan shows where the database spent time","Inspect actual work on a test database.","PostgreSQL · example query","1,4","EXPLAIN (ANALYZE, BUFFERS)\nSELECT id, status, start_at FROM bookings\nWHERE resource_id = 12 AND status = 'CONFIRMED'\nORDER BY start_at DESC LIMIT 20;"],
  ["clock","Sample resources during the load test","One snapshot can miss the highest reading.","Start/Run a short test/60 seconds","During/Collect samples/About every 2 seconds","After/Read the log/Peak CPU and RAM"],
  ["ledger","A separate test checks concurrent bookings","Count every response for one free slot.","0","Expected outcomes","Requests:50 independent attempts","Created:1 with 201","Conflict:49 with 409","Check:1 + 49 + 0 = 50"],
  ["paper","A performance record names the test conditions","Use measured values when writing hardware requirements.","0","Report 6 · evidence draft","Build · record the tested tag","Data · describe the load set","Latency · enter measured p95","Resources · attach peak samples"],
  ["interview","How would you investigate a slow list?","I count queries and inspect the plan.","I change one thing and measure again.","I add a cache first."],
  ["ticket","A shop can test search under load","A target needs a repeatable data set.","Shop search","Example","Filter by category and price","Data/50000 products","Target/p95 at most 300 ms","Evidence/Repeat the same query"],
  ["tree","The report keeps the slow tail visible","Keep the raw observations beside the calculation.","Performance run","1Input data","1Sorted times","2*Rank 95","2Slowest requests","1Resource log"],
  ["practice","Measure one list on your test build","Record the data size and revision.","Calculate p95 from sorted times.","Save the slowest result and resource log."]
];
