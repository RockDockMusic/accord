# Accord

A round table for problems that have more than two sides.

Most negotiation tools assume a buyer and a seller, one offer, one counter. Real
disputes rarely look like that. A water rights quarrel has four villages. A
co-founder split has three people who each want something different. Accord is
built for exactly those rooms: two to four parties seat themselves at a shared
dilemma, each writes down what they privately need, and an AI Mediator does not
pick a winner. It writes one compromise that tries to satisfy everyone at the
table at once, then reads the room and declares ACCORD or IMPASSE.

The synthesis happens inside a GenLayer contract, so the compromise is not the
opinion of one server that could be bribed or spoofed. A quorum of validators
each re-runs the mediation and the table only seals on the outcome they reach
together, the verdict matched exactly and the per-seat satisfaction within a
margin. The compromise text is the Mediator's craft; what the network actually
agrees on is whether the table holds.

## Article I, The table

`found_table(topic, dilemma, name, interests)` opens a summit and seats you as
party zero. You state the topic, the dilemma everyone is gathered to solve, and
your own private interests. The table stays open for others to arrive.

## Article II, The seats

`join_table(table_id, name, interests)` takes one of the remaining seats, up to
four in all. Every party records what they need in their own words. Nobody sees
a verdict yet, only a table filling up.

## Article III, The convening

`convene(table_id)` is the moment of consensus. The Mediator reads every seat's
interests together and synthesizes a single compromise, weighing them against
one another rather than scoring any one submission. It returns ACCORD with a
satisfaction reading for each seat, or IMPASSE when no compromise can hold. The
reads, `get_tables`, `get_table`, and `get_stats`, feed the summit roster and
the counters.

Interests are bounded and treated as untrusted text: a seat that tries to
instruct the Mediator instead of stating a need cannot hijack the table.

## On consensus

Convening is the only write that wakes the model. Founding and joining are plain
deterministic state. The Mediator's compromise is generated prose, so it is
never what validators compare; they compare the categorical outcome and the
satisfaction numbers, which is what keeps an N-party synthesis reproducible on
every node. This is multi-party convergence to one agreement, not a pairwise
match and not a one-to-one price haggle.

## The room

A static React frontend (Next.js 14, exported to flat files) talking to Bradbury
through `genlayer-js`, no backend of its own. The design is a deep emerald
council chamber with brass: spatial floating panels at depth, soft mesh-gradient
light, and tactile micro-responses on every seat and gavel. Bodoni-style display
over a clean grotesque body, brass numerals for the satisfaction readings. While
the validators deliberate, the room stages the convening and peeks the
Mediator's draft compromise before the table seals.

## Sit down

    genvm-lint lint contracts/contract.py --json
    gltest tests/integration/ -v -s --network studionet
    genlayer deploy --contract contracts/contract.py
    cd frontend && npm install && npm run build

No stake, no escrow, no custody. A network fee is the only cost of taking a seat.
Claim test GEN from the faucet before you convene.

Live, https://rockdockmusic.github.io/accord/ . Contract `0x3b81ad2FD0E06Ae92F1b1870A42bB179daaAB138` on the Bradbury explorer at https://explorer-bradbury.genlayer.com/address/0x3b81ad2FD0E06Ae92F1b1870A42bB179daaAB138 , deployed in transaction `0x4efbee6867864f2a8bde2d28625efcdcb9fea515f3e987148cc2096f9b65c04f` . Faucet, https://testnet-faucet.genlayer.foundation/ . Network, GenLayer Bradbury Testnet.
