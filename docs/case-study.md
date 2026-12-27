# Why a match still needs a decision

A writer reviewing an eight-language glossary has two different questions. Did the software find relevant wording? Is that wording suitable for this exact cell?

## A reference can contain an extra step

In B14, the source asks the reader to select a speed. A German reference also tells the reader to press a button again. A lookup can return a perfect English key match and still introduce an unsupported instruction. ManualFill shows the full candidate and offers a separate first-step proposal. The writer can compare them before selecting either one.

## A space can create a false alarm

In I15, Arabic step 2 begins immediately after the full stop. Counting only markers followed by spaces misses one step. The fill workflow inserts a space when a line begins with a short number, a period or closing parenthesis, then a letter. A decimal such as 3.5 is left alone. Audit mode reports the original formatting without changing it. This is a heuristic; numbered labels and abbreviations still need review.

## A unit can carry meaning without letters

In H11 and I11 the source contains a fraction and an inch mark. Normalisation brings common fraction glyphs and unit punctuation together for lookup. The actual candidate retains its local script. An existing target is preserved until a writer takes the proposed change.

## Evaluate the result

The fixture has 120 target cells. The first pass fills 106 and flags 14. A single manual decision and one batch selection resolve six flags. The other eight have no reference. Leaving those cells unresolved makes missing content visible to a translator. These figures measure fixture behaviour only.

## Trade-offs

Exact normalised matching is explainable but misses paraphrases. Number and unit checks cannot judge the meaning of an instruction. A local browser bundle reduces setup time, at the cost of browser storage limits. Next steps would include manual usability testing with technical writers, more languages and a broader set of layout fixtures.
