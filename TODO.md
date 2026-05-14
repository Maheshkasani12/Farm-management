# TODO - Enforce unique Animal tagNumber

- [x] Add unique MongoDB index/constraint for `tagNumber` (global uniqueness)
- [x] Add server-side pre-check in `createAnimal` to block duplicates with message: `tag number already exists`
- [x] Add safety-net handling for Mongo duplicate key errors (E11000)

- [ ] Run backend tests / quick sanity check by starting server and creating duplicate tags

