# TIW8 Projet ACOW

## Authors
- BENAZIZ Oussama p2007990
- ELFILALI Ayoub p1811588
- HASSAN-BABIKER Wail p1802896
- CHAMBAS Corentin p2004753

## Project Git
clone the project with http:
```sh
git clone https://forge.univ-lyon1.fr/p2004753/acow.git
```

clone the project with ssh:
```sh
git clone git@forge.univ-lyon1.fr:p2004753/acow.git
```

deployment url: http://192.168.74.155/acow/

### Browser Configuration for Voice Chat
It is recommended to use Chrome browser to test this project. For the voice chat functionality to work properly, you need to:

- Open Chrome and navigate to chrome://flags/
- Search for Insecure origins treated as secure
- Enable this flag
- Add http://192.168.74.155 to the text field
- Restart Chrome for changes to take effect

This configuration is required to allow access to the microphone on the insecure HTTP connection.

### Project Setup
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

### acow (Ayoub Corentin Oussama Wail)
- one drafter who is picking a word and drawing it
- one or multiple guessers who a trying to guess the picked word
- vocal chat (mostly working -> no time to fix bugs sometimes happening)

### features
- create game (get room id)
- join game (enter room id)
- view players in the same room
- sync chat messages (invalid guess or valid guess) using webrtc
- sync canvas state using webrtc

### peer connections and webrtc
- the player who is creating the game is called the host
- the host has a peer connection (rx: receiver, tx: transmitter) to each player in the game
- the host receives messages from players and forwards them (if needed) to other players
- the players only have a connection to the host (rx and tx)