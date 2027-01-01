export const title = "Prioritizing Core Flows & Risk-First Sequencing (Preventing Double-Booking First)";
export const pages = [
  ["cover","Which booking risk should you solve first?","Choose the rule that must hold when two students request the same slot together."],
  ["ticket","A shared slot needs a reliable rule","The core booking check comes before decoration.","S22","P0","Create a reservation","Value/5 of 5","Risk/5 of 5","Question/Can two requests both win?"],
  ["edit","A small release gap can affect everyone","Prove the risky part early while there is time to repair it.","Deploy and hope every server agrees.","Check the running version on each server.","Keep the results with the release."],
  ["sheet","Score value and risk separately","A high score on both axes calls for early work.","Work/Value/Risk","Booking and audit/5/5","Availability/5/4","Check-in/4/4","Role view/3/1"],
  ["timeline","The core check has an early deadline","Later work depends on the first proof.","Iteration 2","Weeks 4–5/Booking core","Weeks 5–7/Linked flows","Weeks 7–8/Optional work"],
  ["form","The first wave proves the booking rule","A test on real PostgreSQL protects later work.","1","Risk plan · excerpt","P0/Protect the shared slot","Gate/Check concurrent requests","P1/Connect cancellation","P2/Polish optional views"],
  ["form","The gate needs a reproducible result","A check must count accepted and rejected requests.","2","Risk plan · excerpt","P0/Protect the shared slot","Gate/Check concurrent requests","P1/Connect cancellation","P2/Polish optional views"],
  ["form","Cancellation depends on the core","A cancelled booking should release the slot safely.","3","Risk plan · excerpt","P0/Protect the shared slot","Gate/Check concurrent requests","P1/Connect cancellation","P2/Polish optional views"],
  ["form","Optional views can wait","A delay should move low-risk polish first.","4","Risk plan · excerpt","P0/Protect the shared slot","Gate/Check concurrent requests","P1/Connect cancellation","P2/Polish optional views"],
  ["guess","Can two requests both see a free slot?","","Yes, both can see it.","No, the first read locks it.","Only the screen decides."],
  ["sequence","A shows the gap between reading and writing","A read alone cannot protect the slot.","4","Request A/Database/Request B","0/1/Read slot","2/1/Read slot","1/0/Free","1/2/Free"],
  ["sheet","The database must protect the final write","An overlap needs a clear response for the user.","Attempt/Outcome","First write/Accepted","Overlapping write/23P01","API response/409 and SM-12","Screen/Offer another slot"],
  ["ledger","The concurrency test has a clear target","These are expected counts for one shared slot.","0","Test target · same lab and time","Requests:50 distinct attempts","Accepted:1 booking","Conflicts:49 responses with 409","Check:1 + 49 = 50"],
  ["split","Adjacent bookings can share a boundary","The end time belongs to the next slot.","First booking","Next booking","Start 09:00/Start 11:00","End 11:00/End 13:00","Excludes 11:00/Includes 11:00"],
  ["interview","Why did you build the booking core first?","A conflict could break every later flow.","I checked concurrent writes on the database.","It seemed difficult."],
  ["chat","The same priority works for stock","A shared resource needs protection at the write.","Buyer/Can I buy the last item?","Seller/Two people want it.","Tester/I will check both orders.","Lead/Verify the stock count."],
  ["recap","Risk guides the order of work","Score value and risk.","Check concurrent writes.","Keep error paths visible.","Defer optional polish."],
  ["practice","Choose a rule to prove today","Pick one shared resource.","Write the expected outcomes.","Save the test plan on its card."]
];
