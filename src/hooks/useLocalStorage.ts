import { useEffect, useReducer, type Dispatch, type Reducer } from 'react';

export interface LocalStorageCodec<State> {
  deserialize(value: unknown): State;
  serialize(state: State): unknown;
}

function readStoredState<State>(
  key: string,
  initialState: State,
  codec: LocalStorageCodec<State>,
): State {
  const storedValue = window.localStorage.getItem(key);
  if (storedValue === null) {
    return initialState;
  }

  let parsedValue: unknown;
  try {
    parsedValue = JSON.parse(storedValue);
  } catch {
    throw new Error(`Saved data for "${key}" is not valid JSON`);
  }

  return codec.deserialize(parsedValue);
}

export function useLocalStorage<State, Action>(
  key: string,
  reducer: Reducer<State, Action>,
  initialState: State,
  codec: LocalStorageCodec<State>,
): [State, Dispatch<Action>] {
  const [state, dispatch] = useReducer(reducer, initialState, (fallback) =>
    readStoredState(key, fallback, codec),
  );

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(codec.serialize(state)));
  }, [codec, key, state]);

  return [state, dispatch];
}
