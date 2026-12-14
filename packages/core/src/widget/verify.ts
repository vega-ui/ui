let verifying = false

export const verifyNotifications = (enabled: boolean) => {
  verifying = enabled
}

export const isVerifying = () => verifying
