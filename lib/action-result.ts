export type ActionFailure = {
  ok: false;
  message: string;
};

export type ActionSuccess<T extends object = Record<never, never>> = {
  ok: true;
} & T;

export type ActionResult<T extends object = Record<never, never>> = ActionSuccess<T> | ActionFailure;

export function actionOk(): ActionSuccess;
export function actionOk<T extends object>(payload: T): ActionSuccess<T>;
export function actionOk<T extends object>(payload?: T): ActionSuccess<T> {
  if (payload === undefined) return { ok: true } as ActionSuccess<T>;
  return { ok: true, ...payload };
}

export function actionFail(message: string): ActionFailure {
  return { ok: false, message };
}
