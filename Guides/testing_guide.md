# Testing Guide

This (work in progress) guide documents how to write, execute and document tests within our project.

## Quick Start: Running Tests Locally

To run all tests, enter the projects root directory and execute
`npm run test`.

Test results will be saved to the /test_results/ directory.

## Writing Tests

This section is relevant for Testers only.

### Opening a new test issue

For each issue/solved problem that requires testing, we keep a seperate testing issue:

Thus, if an issue is newly "finished" (meaning: placed in the `Sprint - Testing` category on the issue board), first create a seperate Testing issue. Do this as follows:

1. Open the "New Issue" dialogue.
   Set the title to `TESTING | <Frontend/Backend> - <Issue name>`
2. Choose the `test_issue_template` from the list of description templates. Follow the template:
    1. Name and link the original issue you are testing.
    2. Briefly list the features and functionalties to be tested.
    3. Create a checklist of the specific tests you plan to implement. Check them once implemented.
    4. Create a checklist of all implemented tests. Passing tests are checked, failing tests left unchecked. Update these as you implement and run tests.
    5. Leave any additional notes in the last section of the same name.
3. Add the appropriate labels:
    - `Bachelor`
    - `Backend` or `Frontend`
    - `Testen`
    - `Sprint`
    - `Sprint - ToDo` or `SPRINT - InProgress`
4. Add the correct milestone tag - this ensures the issue shows up correctly on the issue board. The milestone should be `Pilot` or `Minimum Viable Product (MVP)` for now. If in doubt, check the current issue board to find the correct one.

### Documenting the tests

#### Implementing tests

Add every test you (plan to) implement to the checklist in the corresponding testing issue (see section above).

#### Running tests

As you run tests, document whether they pass or fail in the testing issue. For failing tests, try to document the point of failure.

#### Testing done?

Once all tests are implemented and run, report the test results to the original developers of the tested piece of software. The developers modify their code to ensure all tests pass, and bounce it back to the testers. If testers approve, testing is done.
