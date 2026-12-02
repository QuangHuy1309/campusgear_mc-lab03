import { Image, StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";

type CatalogBannerProps = {
  title: string;
  subtitle?: string;
};

export function CatalogBanner({ title, subtitle = "" }: CatalogBannerProps) {
  return (
    <View style={styles.banner}>
      <Image
        source={require("@/assets/images/banner.png")}
        style={[StyleSheet.absoluteFill, styles.bgImage]}
        resizeMode="cover"
      />
      <View style={[StyleSheet.absoluteFill, styles.overlay]} />
      <View style={styles.texts}>
        <Text style={styles.title}>{title}</Text>
        {subtitle !== "" && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    height: 136,
    borderRadius: theme.radius.md,
    overflow: "hidden",
    justifyContent: "center",
    backgroundColor: theme.colors.primaryDark,
  },
  bgImage: {
    width: "100%",
    height: "100%",
  },
  overlay: {
    backgroundColor: "rgba(15, 23, 42, 0.28)",
  },
  texts: {
    width: "62%",
    paddingLeft: theme.spacing.lg,
    gap: theme.spacing.xs,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  subtitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#E2E8F0",
  },
});
