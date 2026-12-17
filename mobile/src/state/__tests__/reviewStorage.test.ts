import {
  parseReviewProgress,
  postponeReview,
  shouldRequestReview,
} from "../reviewStorage";

it("pide la valoración en la tercera partida y luego cada diez", () => {
  let progress = parseReviewProgress(null);
  const requestedAt: number[] = [];
  for (let match = 1; match <= 25; match += 1) {
    progress = { ...progress, finishedMatches: match };
    if (!shouldRequestReview(progress)) continue;
    requestedAt.push(match);
    progress = postponeReview(progress);
  }
  expect(requestedAt).toEqual([3, 13, 23]);
});

it("empieza de cero si los datos están dañados", () => {
  const initial = { finishedMatches: 0, nextRequestAt: 3 };
  expect(parseReviewProgress("{roto")).toEqual(initial);
  expect(parseReviewProgress("null")).toEqual(initial);
  expect(
    parseReviewProgress('{"finishedMatches":-1,"nextRequestAt":"x"}'),
  ).toEqual(initial);
});
