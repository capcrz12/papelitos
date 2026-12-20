import { act, renderHook } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { isAvailableAsync, requestReview } from "expo-store-review";
import { useReviewRequest } from "../useReviewRequest";

const KEY = "querule.review.v1";
const readProgress = async () =>
  JSON.parse((await AsyncStorage.getItem(KEY)) ?? "null");

/** Termina una partida y espera más de lo que tarda en pedirse. */
const finishMatch = async (during?: (cancel: () => void) => void) => {
  const { result, unmount } = renderHook(() => useReviewRequest(true));
  await act(async () => {});
  during?.(result.current);
  await act(async () => jest.advanceTimersByTime(5000));
  unmount();
};

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.mocked(requestReview).mockClear();
  jest.useFakeTimers();
});
afterEach(() => jest.useRealTimers());

it("pide la valoración una vez, tras la tercera partida", async () => {
  await finishMatch();
  await finishMatch();
  expect(requestReview).not.toHaveBeenCalled();
  await finishMatch();
  expect(requestReview).toHaveBeenCalledTimes(1);
  await finishMatch();
  expect(requestReview).toHaveBeenCalledTimes(1);
  expect(await readProgress()).toEqual({
    finishedMatches: 4,
    nextRequestAt: 13,
  });
});

it("si se cancela, la pide tras la siguiente partida", async () => {
  await AsyncStorage.setItem(KEY, JSON.stringify({ finishedMatches: 2 }));
  await finishMatch((cancel) => cancel());
  expect(requestReview).not.toHaveBeenCalled();
  await finishMatch();
  expect(requestReview).toHaveBeenCalledTimes(1);
});

it("no la da por pedida si la tienda no está disponible", async () => {
  await AsyncStorage.setItem(KEY, JSON.stringify({ finishedMatches: 2 }));
  jest.mocked(isAvailableAsync).mockResolvedValueOnce(false);
  await finishMatch();
  expect(requestReview).not.toHaveBeenCalled();
  expect((await readProgress()).nextRequestAt).toBe(3);
});

it("no cuenta nada si no hay una partida terminada", async () => {
  renderHook(() => useReviewRequest(false));
  await act(async () => {});
  expect(await readProgress()).toBeNull();
});
