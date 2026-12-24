# Rules of the ward library (invented)

## lending
A loan lasts 14 days. Adults may have 5 books at a time, children 3.
Nobody borrows while blocked, or while one of his books is overdue.
If a book is reserved, only the first person in the queue may take it.
Nobody borrows a second copy of a book that he has at home.

## renewing
A loan can be renewed once, by 7 days from its due date. Not when it is overdue,
and not when somebody is waiting for the book.

## late-fees
1,000 dong for each day, at most 20,000 for a book.
Children pay half of that, so at most 10,000.
The fee is booked when the book comes back. Only the librarian may cancel a fee;
at the desk one can only ask for it, once for each loan, and only when it is late.

## reserving
Only when no copy is free. Nobody reserves a book that he has at home,
or that he has reserved already.

## letters
One letter for each person and day. There are three: `due_soon` (a loan ends within
3 days), `overdue`, and `ready` (first in the queue, and a copy is free).
