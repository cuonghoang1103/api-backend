export const title = "Frontend Architecture Design: Component Tree, State, Routes & Error/Loading UX";
export const pages = [
  ["cover", "Give each part of a screen a clear job", "Turn a checkout sketch into a component tree and decide where changing values should live."],
  ["memo", "A kitchen drawer works best with a purpose", "Grouping related tools makes the next change easier.", "Kitchen plan", "Where would you look for the lid of a pot?", "Screen plan", "Keep checkout tools near checkout."],
  ["tree", "Feature folders give screen code a home", "Shared controls should work without knowing checkout rules.", "src/", "1app/", "1*features/", "2order/", "3pages/CheckoutPage.tsx", "1components/", "1lib/"],
  ["wire", "Mark each job on the approved sketch", "A visible section can become a component with one responsibility.", "Checkout", "Shipping address", "Enter delivery details", "Place order", "Show the cart summary"],
  ["tree", "The page brings the checkout pieces together", "The route checks who may enter before showing the checkout page.", "StorefrontShellLayout", "1ProtectedRoute", "2*CheckoutPage"],
  ["tree", "The cart summary reads data from the server", "The summary can load while the page stays visible.", "StorefrontShellLayout", "1ProtectedRoute", "2CheckoutPage", "3*CartSummaryPanel"],
  ["tree", "Keep the field error next to the form", "An address error belongs under the input that needs attention.", "StorefrontShellLayout", "1ProtectedRoute", "2CheckoutPage", "3CartSummaryPanel", "3ShippingAddressForm", "4*FieldErrorText"],
  ["sheet", "Different values belong in different places", "The owner depends on how the value changes.", "Value/Owner/Example", "Saved data/Server/Cart", "Shared search/*URL/Filters", "Draft/Form/Address", "Open panel/Local screen/Dialog"],
  ["source", "Keep a search that someone else can reopen", "The same address restores the filters after a reload.", "Browser address · Search example", "1", "/labs?q=iot&capacity=30&page=0\nq          iot\ncapacity   30\npage       0"],
  ["checklist", "Draw the states missing from the perfect screen", "Each failure needs a way forward.", "Beyond the filled cart", "Loading and blocked submission", "Empty cart", "Input error", "Stock conflict", "Fallback after a display error"],
  ["sheet", "A shared client can route failures to the right place", "The response code helps choose the next screen action.", "HTTP/Meaning/Action", "400/Field error/Show under input", "401/Session expired/Try refresh", "403/Forbidden/Offer return", "409/Conflict/*Show choices"],
  ["timeline", "One refresh can serve several waiting requests", "A failed refresh should send the user back to sign in.", "Expired session", "401/Queue calls", "Refresh/One attempt", "Success/Resume calls", "Failure/Sign in again"],
  ["guess", "Does a route guard protect the order itself?", "Only buyers see checkout. Which check is still essential?", "Check permission on the server", "Hide the address bar", "Rename the page"],
  ["memo", "A protects the action on the server", "A hidden address cannot prove that the caller may place an order.", "Session review", "Keep refresh tokens out of localStorage.", "C3", "Check buyer rights on every order."],
  ["chat", "Share controls without sharing every screen value", "A local change should stay close to its owner.", "Developer/Where does this dialog state go?", "Reviewer/Who needs to read it?", "Developer/Only this form.", "Reviewer/Keep it beside the form."],
  ["interview", "Where would you keep the selected filters?", "I put shareable filters in the URL.", "The next person can reopen the same search.", "I put everything in one global store."],
  ["practice", "Sketch one feature from your own mockup", "Draw the component tree.", "Give each changing value an owner.", "Mark the five screen states and mobile controls."],
  ["recap", "A screen is easier to change when ownership is clear", "Keep features together.", "Build a component tree.", "Separate four kinds of state.", "Plan failure and recovery."]
];
