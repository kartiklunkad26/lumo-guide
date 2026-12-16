/*
 * Sources (checked 2026-12-15):
 * - OWASP Password Storage Cheat Sheet: Argon2id first (min m=19 MiB, t=2, p=1); scrypt if Argon2id isn't
 *   available; bcrypt "should only be used ... in legacy systems where Argon2 and scrypt are not available"
 *   (work factor 10+, 72-byte limit); PBKDF2-HMAC-SHA256 600,000 iterations for FIPS-140; salts; upgrading legacy
 *   hashes on next sign-in: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
 * - hashcat 6.2.6 benchmarks on one RTX 4090 (hashcat forum, "Benchmarks for Nvidia's new 4000-series GPUs"):
 *   SHA2-256 (mode 1400) about 21-22 GH/s; bcrypt (mode 3200) at 32 iterations (cost 5) about 185 kH/s:
 *   https://hashcat.net/forum/post-56468.html . Chick3nman's widely reported RTX 4090 run is in the same range:
 *   https://www.tomshardware.com/news/rtx-4090-password-cracking-comparison
 * - NIST IR 8547 (final, Oct 2026), Transition to Post-Quantum Cryptography Standards: quantum-vulnerable public-key
 *   algorithms deprecated after 2030, disallowed after 2035; SHA-2, SHA-3 and AES stay approved:
 *   https://csrc.nist.gov/pubs/ir/8547/final (the NIST page returned 503 on 2026-12-15; dates confirmed via
 *   secondary reports, e.g. https://www.helpnetsecurity.com/2026/10/28/nist-post-quantum-cryptography-migration-roadmap/).
 *   Re-check the primary before changing any quantum wording.
 * Not checked in this pass: Grover's square-root bound (standard result, wording unchanged); auth-provider docs.
 */
import type { LessonContent, Scene } from "../types";

const scenes: Scene[] = [
  {
    id: "cold-open",
    act: "The idea",
    title: "Hashing",
    line: "A hash is a one-way fingerprint of data, and how you hash passwords decides what a leaked table reveals. Example: a copy of your store's customer table turns up on a forum: 12,400 rows. Whether your customers' passwords leaked too depends on one column.",
    note: "A [hash](term:hash) is a one-way fingerprint of data. How you hash passwords decides what a leaked table reveals.",
    more: "Example: a copy of your store's customer table turns up on a forum, with 12,400 rows. Whether your customers' passwords leaked too depends on one column: password_hash.",
    about: "Concept: a hash is a one-way fingerprint of data; how passwords are hashed decides what a leaked table reveals. Example: the store's customer table (email, name, address, password_hash) is posted on a forum.",
    questions: [
      "How do customer tables end up on forums?",
      "Is a leak like this my fault if I used a big platform?",
      "What should I do in the first hour?",
    ],
    terms: ["hash"],
  },
  {
    id: "fingerprint",
    act: "Act 1 · The idea",
    title: "A fingerprint for data",
    line: "A hash turns any input, a password or a whole file, into a short fingerprint of the same size. The same input always gives the same fingerprint.",
    callout: "Same input, same fingerprint. Any size in, same size out.",
    note: "A hash turns any input into a fixed-size fingerprint. The same input always gives the same fingerprint.",
    more: "A password and a 2.4 MB invoice both come out of [SHA-256](term:sha-256) as 64 hex characters. Your app already relies on hashes: package integrity checks, git commit IDs and webhook signatures.",
    anchor: "hash-function",
    placement: "top",
    about: "What a hash is: 'sunshine1' and a 2.4 MB invoice PDF both go through SHA-256 and come out as 64-character fingerprints.",
    questions: [
      "Where else does my app use hashes?",
      "Can two different inputs have the same fingerprint?",
      "Is hashing the same as encryption?",
    ],
    terms: ["hash", "sha-256"],
  },
  {
    id: "one-way",
    act: "Act 1 · The idea",
    title: "Easy forwards, no way back",
    line: "Change one character and the fingerprint changes completely. And there's no way to compute the input back from the fingerprint; the only way to find it is to guess and compare.",
    callout: "A fingerprint tells you nothing about what made it.",
    note: "Change one character and the fingerprint changes completely, and you can't compute the input back from it.",
    more: "'sunshine1' and 'sunshine2' give fingerprints with nothing in common. There's no way to run a hash backwards; the only way to find an input is to guess and compare. Hashing isn't encryption: there's no key.",
    anchor: "hash-function",
    placement: "bottom",
    about: "Two properties: 'sunshine1' and 'sunshine2' give unrelated fingerprints, and there is no way to compute the input from the fingerprint (only to guess inputs and compare).",
    questions: [
      "Why can't a hash be reversed?",
      "If it can't be reversed, how do passwords get cracked?",
      "Why does one changed letter change everything?",
    ],
    terms: [],
  },
  {
    id: "check-without-storing",
    act: "Act 1 · The idea",
    title: "Check a password without keeping it",
    line: "So your store keeps the fingerprint, not the password. At sign-in it hashes what the customer typed and compares. Your sign-up code uses SHA-256, a fast, general-purpose hash.",
    note: "Your store keeps the fingerprint, not the password. At sign-in it hashes what's typed and compares.",
    more: "If the fingerprints match, the customer is signed in, and the password itself is never stored. Your sign-up code uses SHA-256, a fast, general-purpose hash. Remember that.",
    anchor: "signin-match",
    placement: "bottom",
    about: "How sign-in works: the typed password is hashed with SHA-256 and compared with the stored fingerprint; the store never keeps the password itself.",
    questions: [
      "Why not just store the password encrypted?",
      "Is SHA-256 a bad hash?",
      "How do I know how my app stores passwords?",
    ],
    terms: [],
  },
  {
    id: "guessing",
    act: "Act 2 · What goes wrong",
    title: "Guess, hash, compare",
    line: "Attackers can't reverse the fingerprints, so they guess. They hash lists of common passwords and look for matches. One graphics card tries about 22 billion SHA-256 guesses a second.",
    callout: "Fast is a feature for files. For passwords, it's a flaw.",
    note: "Attackers can't reverse fingerprints, so they guess. One graphics card tries about 22 billion SHA-256 guesses a second.",
    more: "That's [password cracking](term:password-cracking): hash a list of common passwords and look for matches. Four of five rows fall in seconds, and maya and ana share a fingerprint because they share a password. Fast is fine for files, bad for passwords.",
    anchor: "gpu-node",
    placement: "bottom",
    about: "Cracking: a wordlist of common passwords goes through a graphics card at about 22 billion SHA-256 guesses a second; four of five rows crack in seconds, and maya and ana share one fingerprint because they share a password.",
    questions: [
      "How fast can attackers really guess?",
      "Why did two customers have the same fingerprint?",
      "Would a long, random password survive?",
    ],
    terms: ["password-cracking"],
  },
  {
    id: "reuse",
    act: "Act 2 · What goes wrong",
    title: "Your leak, their accounts",
    line: "People reuse passwords. Cracked ones get tried on email, banks and other stores, so one leaked table opens doors far beyond your store.",
    callout: "Your leak becomes your customers' problem everywhere.",
    note: "People reuse passwords, so cracked ones get tried on email, banks and other stores. That's [credential stuffing](term:credential-stuffing).",
    more: "Wherever a customer reused a password, the attacker signs in. One leaked table opens doors far beyond your store and becomes your customers' problem everywhere.",
    anchor: "reuse-sites",
    placement: "left",
    about: "Credential stuffing: the cracked email and password pairs are tried on email, banking and other store logins, and they work where people reused them.",
    questions: [
      "What is credential stuffing?",
      "Do I have to tell customers about a leak?",
      "How do other sites defend against this?",
    ],
    terms: ["credential-stuffing"],
  },
  {
    id: "salt",
    act: "Act 3 · The fix",
    title: "A pinch of salt",
    line: "Mix a random salt, different for every customer, into each password before hashing. The same password now gives different fingerprints, and precomputed lists of fingerprints are useless.",
    callout: "Salt isn't secret. It turns one big job into one job per customer.",
    note: "A random [salt](term:salt) per customer, mixed in before hashing, gives identical passwords different fingerprints.",
    more: "Precomputed lists of fingerprints stop matching, and every customer becomes a separate job for an attacker. The salt is stored next to the hash and isn't secret. Salted SHA-256 is still fast, though.",
    anchor: "maya-ana-salted",
    placement: "right",
    about: "Salting: each row gets a random salt stored next to its hash; maya's and ana's identical passwords now have different fingerprints, and a precomputed table of common-password fingerprints no longer matches anything.",
    questions: [
      "Where do I store the salt?",
      "Does the salt need to be secret?",
      "Is salt enough on its own?",
    ],
    terms: ["salt"],
  },
  {
    id: "slow",
    act: "Act 3 · The fix",
    title: "Make every guess expensive",
    line: "Password hashes like Argon2id and bcrypt are slow on purpose. Your sign-in pays a few milliseconds once; an attacker pays it on every guess. Guessing drops from billions a second to thousands.",
    callout: "Slow for you once. Slow for an attacker on every guess.",
    note: "[Password hashes](term:password-hash) like Argon2id and bcrypt are slow on purpose, so every attacker guess costs real time.",
    more: "Your sign-in pays a few milliseconds once; an attacker pays it on every guess. One graphics card drops from about 22 billion guesses a second to thousands. Weak passwords can still fall, one customer at a time.",
    anchor: "slow-hash-bar",
    placement: "left",
    about: "Slow hashing: the column switches to Argon2id; guess rates on one graphics card drop from about 22 billion a second for SHA-256 to thousands for bcrypt or Argon2id. Weak passwords can still fall, one customer at a time.",
    questions: [
      "Argon2id or bcrypt: which should I use?",
      "Won't slow hashing slow down my sign-in?",
      "Can weak passwords still be cracked?",
    ],
    terms: ["password-hash"],
  },
  {
    id: "quantum",
    act: "Looking ahead",
    title: "Hashes hold up against quantum",
    line: "Quantum computers could break some of today's locks, but not hashes. The best known quantum attack only speeds up guessing, and SHA-256 and slow password hashes keep a wide margin.",
    callout: "The locks quantum computers threaten, key exchange and signatures, are a separate topic.",
    note: "Quantum computers threaten key exchange and signatures. Against hashes, the best known attack only speeds up guessing.",
    more: "SHA-256, slow password hashes and symmetric encryption like AES-256 keep a wide margin. The locks a [quantum computer](term:quantum-computer) could break, key exchange and signatures, are a separate topic.",
    anchor: "quantum-node",
    placement: "left",
    about: "Quantum outlook: hashes, password hashing and symmetric encryption like AES-256 hold up; key exchange and signatures are what quantum computers threaten, a separate topic from this lesson.",
    questions: [
      "What could quantum computers actually break?",
      "Should I switch to a different hash for quantum?",
      "When might quantum computers arrive?",
    ],
    terms: ["quantum-computer"],
  },
  {
    id: "how-to",
    act: "Do it",
    title: "Don't roll your own",
    line: "Let your auth provider store passwords, or use Argon2id through a well-known library. Never plain text, fast hashes or encryption, and check what your generated sign-up code does.",
    note: "Let your auth provider store passwords, or use Argon2id through a well-known library.",
    more: "Never plain text, a bare fast hash or reversible encryption. OWASP now keeps bcrypt for older systems that can't use Argon2id or scrypt. Check what your AI-generated sign-up code does, upgrade old hashes as customers sign in, and offer passkeys.",
    about: "Checklist: use an auth provider; otherwise Argon2id via a library with defaults (scrypt if Argon2id isn't available; bcrypt only in older systems); never plain text, a bare fast hash, or reversible encryption; review AI-generated sign-up code; upgrade old hashes on sign-in; offer passkeys.",
    questions: [
      "How do I move existing SHA-256 hashes to Argon2id?",
      "Which auth providers handle this for me?",
      "What are passkeys, and do they remove passwords?",
    ],
    terms: [],
  },
];

export const lesson: LessonContent = {
  id: "hashing",
  title: "Hashing",
  description:
    "What a hash is, why fast hashes give passwords away, and how salted, slow hashing keeps a leaked customer table from becoming leaked accounts.",
  previewScene: "guessing",
  context: `The concept: a hash is a one-way fingerprint of data, and how a store hashes passwords decides what a leaked customer table reveals. The lesson opens with this concept, then the example (illustrative, not a real incident).
The story: the online store (from the other lessons) has customer accounts. A copy of its customer table (email, name, address, password_hash) leaks and is posted on a forum. The store's sign-up code hashed passwords with plain SHA-256, no salt. It isn't part of the main "Agent security readiness" journey; it was written as the first lesson of a deeper cryptography and post-quantum track, which isn't scheduled, so don't promise follow-up lessons.
- A hash function (e.g. SHA-256) maps any input to a fixed-size fingerprint (256 bits, 64 hex characters). Deterministic; a one-character change gives an unrelated output; it can't be computed backwards (the only way to find an input is to guess and compare); collisions are practically impossible to find for SHA-256. Hashing is not encryption: there's no key and no way back.
- Hashes are everywhere: file and package integrity (package-lock.json "integrity" fields), git commit IDs, Stripe webhook signatures (HMAC-SHA256, a keyed hash), certificate and token signatures (which sign a hash of the data).
- Password storage: store a fingerprint, hash the typed password at sign-in and compare. Attackers who steal the table guess: hash common passwords and compare. hashcat benchmarks on one RTX 4090 graphics card: about 21 to 22 billion SHA-256 guesses per second (the lesson rounds to about 22 billion), versus about 185,000 per second for bcrypt at cost 5, so roughly 6,000 per second at cost 10. Argon2id is memory-hard, so graphics cards gain even less. Common passwords from wordlists crack in seconds against unsalted SHA-256; a long random password still survives.
- Without salt, identical passwords have identical fingerprints (one crack opens both accounts) and precomputed tables of common-password fingerprints work instantly. A salt is a random value per user, stored next to the hash, not secret; password-hashing libraries generate and store it for you.
- Use a slow password hash. OWASP's Password Storage Cheat Sheet: Argon2id first (minimum about 19 MiB memory, 2 iterations, parallelism 1); scrypt if Argon2id isn't available; bcrypt only for legacy systems where Argon2id and scrypt aren't available (cost 10 or more; inputs over 72 bytes are truncated); PBKDF2-HMAC-SHA256 with 600,000 iterations where FIPS compliance is required. bcrypt is still slow and far better than a fast hash, so an existing bcrypt setup isn't an emergency. On a laptop, Argon2id at those settings takes about 12 ms. Never store plain text, a bare fast hash (MD5, SHA-1, SHA-256), or reversibly encrypted passwords (whoever gets the key gets every password).
- Credential stuffing: cracked email/password pairs are tried on other sites because people reuse passwords. Defenses: slow salted hashing, rate limiting sign-in, breached-password checks, MFA, passkeys.
- Migrating from fast hashes: on each customer's next sign-in, verify against the old hash and re-store with Argon2id; or wrap existing hashes (Argon2id over the old SHA-256 output) right away, then upgrade on sign-in.
- Auth providers (Clerk, Auth0, Supabase Auth, Firebase Auth and others) store passwords with slow salted hashes for you. AI-generated sign-up code sometimes uses a fast hash, so check it.
- Quantum: Grover's algorithm gives at most a square-root speedup for brute-force search, so it doesn't break SHA-256 or slow password hashes in practice; NIST keeps SHA-2 and SHA-3 approved. Symmetric encryption like AES-256 also holds. Quantum computers threaten public-key cryptography: key exchange and signatures, a separate topic from this lesson. Don't speculate about when large quantum computers will exist; NIST IR 8547 deprecates today's quantum-vulnerable public-key algorithms after 2030 and disallows them after 2035.`,
  scenes,
};
