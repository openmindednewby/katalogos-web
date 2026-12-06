import { BffRequestError } from '@dloizides/auth-client';

import { registerSessionExpiryInterceptor } from './sessionExpiry';

const mockEmit = jest.fn();
const mockDispatch = jest.fn();
const mockClearSession = jest.fn(() => ({ type: 'auth/clearSession' }));
const mockGetCurrentUser = jest.fn();

jest.mock('./events/apiEventBus', () => ({
  apiEventBus: { emit: (...args: unknown[]): void => mockEmit(...args) },
}));

jest.mock('../../store/reduxStore', () => ({
  reduxStore: { dispatch: (...args: unknown[]): void => mockDispatch(...args) },
}));

jest.mock('../../store/slices/authSlice', () => ({
  clearSession: (): unknown => mockClearSession(),
}));

jest.mock('../../auth/bffClient', () => ({
  bffAuthClient: { getCurrentUser: (): unknown => mockGetCurrentUser() },
}));

type ErrorHandler = (error: unknown) => Promise<unknown>;

interface FakeAxios {
  handler: ErrorHandler | null;
  interceptors: { response: { use: jest.Mock } };
}

function makeAxios(): FakeAxios {
  const fake: FakeAxios = {
    handler: null,
    interceptors: {
      response: {
        use: jest.fn((_onFulfilled: unknown, onRejected: ErrorHandler) => {
          fake.handler = onRejected;
          return 1;
        }),
      },
    },
  };
  return fake;
}

describe('registerSessionExpiryInterceptor', () => {
  beforeEach(() => {
    mockEmit.mockReset();
    mockDispatch.mockReset();
    mockClearSession.mockClear();
    mockGetCurrentUser.mockReset();
  });

  it('on a 401 with a dead session (/bff/me returns null): clears the session and emits session-expired', async () => {
    mockGetCurrentUser.mockResolvedValue(null);
    const axios = makeAxios();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- minimal axios stub
    registerSessionExpiryInterceptor(axios as any);

    const error = { response: { status: 401 }, config: {} };
    await expect(axios.handler?.(error)).rejects.toBe(error);

    expect(mockGetCurrentUser).toHaveBeenCalledTimes(1);
    expect(mockClearSession).toHaveBeenCalledTimes(1);
    expect(mockDispatch).toHaveBeenCalledTimes(1);
    expect(mockEmit).toHaveBeenCalledWith({ type: 'session-expired' });
  });

  it('on a 401 with a live session (/bff/me returns a user): does NOT clear the session or emit', async () => {
    mockGetCurrentUser.mockResolvedValue({ sub: 'user-1' });
    const axios = makeAxios();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- minimal axios stub
    registerSessionExpiryInterceptor(axios as any);

    const error = { response: { status: 401 }, config: {} };
    await expect(axios.handler?.(error)).rejects.toBe(error);

    expect(mockGetCurrentUser).toHaveBeenCalledTimes(1);
    expect(mockClearSession).not.toHaveBeenCalled();
    expect(mockEmit).not.toHaveBeenCalled();
  });

  it('on a 401 where the /bff/me probe throws a 5xx server error: keeps the session and does not emit', async () => {
    mockGetCurrentUser.mockRejectedValue(new BffRequestError('BFF request failed (503)', 503, null));
    const axios = makeAxios();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- minimal axios stub
    registerSessionExpiryInterceptor(axios as any);

    const error = { response: { status: 401 }, config: {} };
    await expect(axios.handler?.(error)).rejects.toBe(error);

    expect(mockGetCurrentUser).toHaveBeenCalledTimes(1);
    expect(mockClearSession).not.toHaveBeenCalled();
    expect(mockDispatch).not.toHaveBeenCalled();
    expect(mockEmit).not.toHaveBeenCalled();
  });

  it('on a 401 where the /bff/me probe fails on the network: keeps the session and does not emit', async () => {
    mockGetCurrentUser.mockRejectedValue(new Error('network down'));
    const axios = makeAxios();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- minimal axios stub
    registerSessionExpiryInterceptor(axios as any);

    const error = { response: { status: 401 }, config: {} };
    await expect(axios.handler?.(error)).rejects.toBe(error);

    expect(mockClearSession).not.toHaveBeenCalled();
    expect(mockEmit).not.toHaveBeenCalled();
  });

  it('on a non-401 (500): does NOT probe /bff/me, clear the session, or emit', async () => {
    const axios = makeAxios();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- minimal axios stub
    registerSessionExpiryInterceptor(axios as any);

    const error = { response: { status: 500 }, config: {} };
    await expect(axios.handler?.(error)).rejects.toBe(error);

    expect(mockGetCurrentUser).not.toHaveBeenCalled();
    expect(mockClearSession).not.toHaveBeenCalled();
    expect(mockEmit).not.toHaveBeenCalled();
  });

  it('on a 403: does NOT treat it as session end', async () => {
    const axios = makeAxios();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- minimal axios stub
    registerSessionExpiryInterceptor(axios as any);

    const error = { response: { status: 403 }, config: {} };
    await expect(axios.handler?.(error)).rejects.toBe(error);

    expect(mockGetCurrentUser).not.toHaveBeenCalled();
    expect(mockEmit).not.toHaveBeenCalled();
  });

  it('always rejects so the original error still surfaces to the caller', async () => {
    mockGetCurrentUser.mockResolvedValue(null);
    const axios = makeAxios();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- minimal axios stub
    registerSessionExpiryInterceptor(axios as any);

    const error = { response: { status: 401 } };
    await expect(axios.handler?.(error)).rejects.toBe(error);
  });
});
