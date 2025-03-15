clone the project with http:
```sh
git clone https://forge.univ-lyon1.fr/p2004753/acow.git
```

clone the project with ssh:
```sh
git clone git@forge.univ-lyon1.fr:p2004753/acow.git
```

deployment url: http://192.168.74.155/acow/

used package manager : pnpm
```sh
# install pnpm globally
npm install -g pnpm@latest-10
```

client:
```sh
# install dependencies
pnpm install 

# lint with eslint
pnpm run lint

# generate static files in /dist
pnpm run build 

# add shadcn button component in /components/ui/button.tsx
pnpm run ui-add button

# start development server
pnpm run dev
```

server:
```sh
# install dependencies
pnpm install 

# lint with eslint
pnpm run lint

# build with tsc
pnpm run build

# start server
pnpm run start
```

start the project in local:
```sh
cd client
# edit .env
#   - comment the first 3 lines
#   - uncomment the last line

pnpm run build

cd ../server

pnpm run start
```

### rights
- desktop users are admins
- mobile users are normal users

*note: do not forget to `ctrl + shift + r` after switching between mobile and desktop in the browser*

### admins can
- add/edit/delete events
- set current event
- access list of all events
- access questions and navigate through them with gestures
- delete questions

### normal users can
- ask question (possibly as an anonymous user)
- upvote/downvote questions
- edit question
- navigate through questions (with gestures)

### gestures 
- `<` navigate to previous question
- `>` navigate to next question
- `o` delete questions (only admins can)

### admin routes (if normal user try to access admin routes they are redirected to the current event)
- `/admin/events`
- `/admin/event/<event_id>`

### user routes
- `/event/<event_id>`
- `/event/<event_id>/question/<question_id>`

### page header
- go to all events (only for admins)
- go to current event
- fullscreen
- dropdown menu when small screen

events and questions can be added by admins and users respectively 
when clicking the `+` button on the bottom right of the screen in
the dedicated pages

### notes
- questions and events where generated with a chatbot and are available
as mock data in `mock-events.ts`. They follow the schema of the questions
given in the TP subject
- websockets are working in prod and successfully communicate state changes
to clients
- you can click on the title of the events/questions to navigate to them

