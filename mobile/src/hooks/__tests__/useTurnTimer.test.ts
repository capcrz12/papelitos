import { act, renderHook } from "@testing-library/react-native";
import { useTurnTimer } from "../useTurnTimer";

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const advance = (ms: number) => act(() => jest.advanceTimersByTime(ms));

it("descuenta segundos y avisa una sola vez al llegar a cero", () => {
  const onExpire = jest.fn();
  const { result } = renderHook(() => useTurnTimer(20, false, onExpire));
  expect(result.current).toBe(20);

  advance(5000);
  expect(result.current).toBe(15);

  advance(14900);
  expect(onExpire).not.toHaveBeenCalled();

  advance(5000);
  expect(result.current).toBe(0);
  expect(onExpire).toHaveBeenCalledTimes(1);
});

it("conserva el tiempo restante durante la pausa", () => {
  const onExpire = jest.fn();
  const { result, rerender } = renderHook(
    ({ paused }: { paused: boolean }) => useTurnTimer(20, paused, onExpire),
    { initialProps: { paused: false } },
  );

  advance(5500);
  rerender({ paused: true });
  advance(60000);
  expect(result.current).toBe(15);
  expect(onExpire).not.toHaveBeenCalled();

  rerender({ paused: false });
  advance(14400);
  expect(onExpire).not.toHaveBeenCalled();
  advance(200);
  expect(onExpire).toHaveBeenCalledTimes(1);
});
