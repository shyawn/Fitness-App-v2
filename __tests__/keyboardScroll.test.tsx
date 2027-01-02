import React from "react";
import { FlatList, Keyboard, TextInput } from "react-native";
// @ts-expect-error: comes with jest-expo, without types
import { act, create } from "react-test-renderer";
import { useKeyboardScroll } from "@/hooks/useKeyboardScroll";

type Result = ReturnType<typeof useKeyboardScroll<string>>;

test("scrolls a covered box above the keyboard, and leaves others alone", () => {
  const listeners: Record<string, (event?: any) => void> = {};
  jest.spyOn(Keyboard, "addListener").mockImplementation(((
    name: string,
    run: () => void,
  ) => {
    listeners[name] = run;
    return { remove: jest.fn() };
  }) as any);
  let boxTop = 700;
  jest.spyOn(TextInput.State, "currentlyFocusedInput").mockReturnValue({
    measureInWindow: (done: any) => done(0, boxTop, 80, 36),
  } as any);

  let result!: Result;
  const Probe = () => {
    result = useKeyboardScroll<string>();
    return null;
  };
  act(() => {
    create(<Probe />);
  });
  const scrollToOffset = jest.fn();
  result.listRef.current = { scrollToOffset } as unknown as FlatList<string>;
  result.onScroll({ nativeEvent: { contentOffset: { y: 100 } } } as any);

  result.onFocus();
  expect(scrollToOffset).not.toHaveBeenCalled(); // keyboard still closed

  act(() =>
    listeners.keyboardDidShow({ endCoordinates: { screenY: 500, height: 300 } }),
  );
  expect(result.keyboardHeight).toBe(300);
  // Box ends at 736, plus a gap of 24, is 260 below the keyboard's top.
  expect(scrollToOffset).toHaveBeenLastCalledWith({ offset: 360 });

  boxTop = 200;
  result.onFocus();
  expect(scrollToOffset).toHaveBeenCalledTimes(1);

  boxTop = 480;
  result.onFocus();
  expect(scrollToOffset).toHaveBeenLastCalledWith({ offset: 140 });

  act(() => listeners.keyboardDidHide());
  expect(result.keyboardHeight).toBe(0);
});
