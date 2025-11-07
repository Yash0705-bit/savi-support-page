import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";

export const useThemeStyles = () => {
  const { theme, palette } = useContext(ThemeContext);

  const styles = {
    container: {
      backgroundColor: palette.background,
      color: palette.text,
      minHeight: "100vh",
      padding: "2rem"
    },
    card: {
      backgroundColor: palette.card,
      border: `1px solid ${palette.border}`,
      color: palette.text,
      padding: "1.5rem",
      borderRadius: "12px"
    },
    header: {
      backgroundColor: palette.card,
      color: palette.text,
      padding: "1rem",
      borderRadius: "12px",
      marginBottom: "1rem"
    }
  };

  return { theme, palette, styles };
};
