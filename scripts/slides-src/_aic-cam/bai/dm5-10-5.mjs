export const title = " Report 6: Software User Guides";
export const pages = [
  ["cover","Can someone use your software without you?","Write a guide that helps a new reader install the app, finish a task and recover from errors."],
  ["paper","A missing step can stop the reader","The reader needs a visible result after each action.","0","Installation guide · draft","Start the application","Open the site","Missing · How do I check startup?"],
  ["chat","Three readers need different answers","Keep delivery, setup and usage easy to find.","Reviewer/What did you deliver?","Installer/How do I start it?","Student/How do I finish my task?","Author/Each question gets a section."],
  ["tree","The report keeps its required headings","Confirm the numbering in your class template.","Report 6","1Record of Changes","1Release Package & User Guides","2Deliverable Package","2Installation Guides","2*User Manual"],
  ["sheet","The package list points to real files","Each row should identify a deliverable.","Item/Location","Source/SOURCE.md","Database/Migrations","Guide/README_RUN.md","Tests/Evidence folder"],
  ["split","Hardware advice needs measurements","Record software versions from the tested machine.","Hardware","Software","Peak memory/Runtime version","Peak CPU/Browser version","Safety margin/Database version"],
  ["source","The installer starts the data services","The example expects healthy services in the status list.","Installation · example","2","docker compose up -d postgres mosquitto\ndocker compose ps"],
  ["guess","What should follow a startup command?","The reader needs to decide whether to continue.","A success check","Another screenshot","The project history"],
  ["ticket","A gives the reader a readiness check","The health response belongs beside the startup step.","Backend","Expected","Check the service","Page/Local health endpoint","Result/UP","If missing/Review startup logs"],
  ["clock","The overview sends readers to their tasks","A role index saves time during the first visit.","Guest/Start here/Section 3.2","Student/Find a task/Role index","Lecturer/Review requests/Role index"],
  ["form","A user guide starts with a goal","The reader should know what will happen at checkout.","1","Checkout · shop example","Goal/Place an order","Step 1/Check cart quantities","Step 2/Choose delivery","Step 3/Apply a valid discount","Step 4/Choose payment and order"],
  ["form","The first step checks the cart","The quantity should match the intended order.","2","Checkout · shop example","Goal/Place an order","Step 1/Check cart quantities","Step 2/Choose delivery","Step 3/Apply a valid discount","Step 4/Choose payment and order"],
  ["form","Delivery needs an address and method","The user should see the chosen delivery details.","3","Checkout · shop example","Goal/Place an order","Step 1/Check cart quantities","Step 2/Choose delivery","Step 3/Apply a valid discount","Step 4/Choose payment and order"],
  ["form","A discount is optional","The updated total gives the user feedback.","4","Checkout · shop example","Goal/Place an order","Step 1/Check cart quantities","Step 2/Choose delivery","Step 3/Apply a valid discount","Step 4/Choose payment and order"],
  ["form","The final step confirms the order","The order list shows what happened next.","5","Checkout · shop example","Goal/Place an order","Step 1/Check cart quantities","Step 2/Choose delivery","Step 3/Apply a valid discount","Step 4/Choose payment and order"],
  ["wire","The screenshot should match the numbered step","Use a clean image from the final build.","Checkout · illustration","Payment method","Test payment","Place order","Check order status"],
  ["interview","How do you know the guide works?","I gave it to a first-time user.","I fixed the step where they stopped.","I pasted every screen into the report."],
  ["edit","A useful error note offers a next step","The reader can recover without calling the author.","Something went wrong.","The item is out of stock.","Reduce the quantity or remove the item."],
  ["recap","A usable guide follows the reader","Name the delivered files.","Pair commands with checks.","Show each user action.","Explain common failures."],
  ["practice","Test your guide with a new reader","Choose one task and capture the final screen.","Observe the reader without prompting.","Fix the first unclear instruction."]
];
