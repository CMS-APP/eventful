import { colors } from "./colors";
import { radius } from "./radius";
import { shadows } from "./shadows";

export const card = {
  small: {
    ...shadows.small,
    backgroundColor: colors.white,
    borderColor: colors.lightGray,
    borderRadius: radius.small,
    borderWidth: 0.5
  },
  medium: {
    ...shadows.medium,
    backgroundColor: colors.white,
    borderColor: colors.lightGray,
    borderRadius: radius.large,
    borderWidth: 1
  },
  tile: {
    ...shadows.small,
    backgroundColor: colors.white,
    borderColor: colors.lightGray,
    borderRadius: radius.large,
    borderWidth: 0.5
  }
};
