import { act, renderHook } from "@testing-library/react-native";
import { useTurnTimer } from "../useTurnTimer";

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const advance = (ms: number) => act(() => jest.advanceTimersByTime(ms));

it("descuenta segundos y avisa una sola vez al llegar a cero", () => {
  const onExpire = jest.fn();
  const { result } = renderHook(() => useTurnTimer(20, onExpire));
  expect(result.current).toBe(20);

  advance(5000);
  expect(result.current).toBe(15);

  advance(14900);
  expect(onExpire).not.toHaveBeenCalled();

  advance(5000);
  expect(result.current).toBe(0);
  expect(onExpire).toHaveBeenCalledTimes(1);
});
