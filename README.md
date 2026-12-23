# Real-Time Chat

## Live demo

**https://realtime-chat-php.vercel.app**

The live demo is the `web/` folder: a Next.js re-implementation of this PHP/MySQL/AJAX chat app that runs entirely in the browser (demo mode). Sign up with a name, pick a colour for your generated avatar, and chat one-to-one with simulated contacts who reply, or open a second tab, log in as another person and watch messages, typing indicators, presence and read receipts sync live between the tabs (BroadcastChannel + localStorage).

Run it locally:

```bash
cd web
npm install
npm run dev
# open http://localhost:3000
```

## The original PHP app

A real-time one-to-one chat application built with PHP, MySQL, vanilla JavaScript and AJAX polling.

- `index.php`: sign-up form (first name, last name, email, password, profile image upload)
- `login.php`: login form
- `users.php`: list of all other users with online/offline status and the last message exchanged, plus live search
- `chat.php`: one-to-one chat thread, polled every 500 ms
- `php/`: request handlers (`signup.php`, `login.php`, `users.php`, `search.php`, `get-chat.php`, `insert-chat.php`, `logout.php`) and `config.php` for the database connection
- `javascript/`: client-side polling and form handling

To run the original, import a MySQL database with `users` and `messages` tables (see the queries in `php/`), set the credentials in `php/config.php`, and serve the folder with PHP (for example XAMPP).
