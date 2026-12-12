type DeepLinkAction = () => void | Promise<void>;

type BootStatus = "pending" | "main" | "other";

let bootStatus: BootStatus = "pending";
let pendingAction: DeepLinkAction | null = null;
let afterBootActions: DeepLinkAction[] = [];

export function isBootReadyOnMain() {
  return bootStatus === "main";
}

export function isBootPending() {
  return bootStatus === "pending";
}

export function setPendingDeepLink(action: DeepLinkAction) {
  pendingAction = action;
}

export function runAfterBoot(action: DeepLinkAction) {
  if (bootStatus === "pending") {
    afterBootActions.push(action);
  } else {
    action();
  }
}

export function resolveBootDeepLink(result: string) {
  bootStatus = result === "Main" ? "main" : "other";

  const action = pendingAction;
  pendingAction = null;

  if (bootStatus === "main") {
    action?.();
  }

  const queued = afterBootActions;
  afterBootActions = [];
  queued.forEach((queuedAction) => queuedAction());
}
