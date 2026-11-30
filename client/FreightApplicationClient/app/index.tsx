import { useRouter } from "expo-router";
import { Platform, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function LandingPage() {
  const router = useRouter();

  if (Platform.OS === "web") {
    return (
      <View style={styles.webContainer}>
        <iframe
          src="/landing/index.html"
          title="Công ty TNHH Phước Tá - Vận chuyển hàng hóa đường sắt Bắc Nam"
          style={styles.iframe}
        />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.nativeContainer}>
      <View style={styles.nativeContent}>
        <Text style={styles.eyebrow}>VẬN TẢI ĐƯỜNG SẮT BẮC – NAM</Text>
        <Text style={styles.title}>CÔNG TY TNHH PHƯỚC TÁ</Text>
        <Text style={styles.description}>
          Giải pháp vận chuyển hàng hóa Bắc – Nam an toàn, nhận hàng tận nơi và giao hàng theo yêu cầu.
        </Text>
        <TouchableOpacity style={styles.loginButton} onPress={() => router.push("/login")}>
          <Text style={styles.loginButtonText}>Đăng nhập hệ thống</Text>
        </TouchableOpacity>
        <Text style={styles.contact}>Hotline: 0908 473 406</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  webContainer: {
    flex: 1,
  },
  iframe: {
    width: "100%",
    height: "100%",
    borderWidth: 0,
  },
  nativeContainer: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#082f49",
  },
  nativeContent: {
    alignItems: "flex-start",
    gap: 18,
  },
  eyebrow: {
    color: "#fb923c",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 1,
  },
  title: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "900",
  },
  description: {
    color: "#dbeafe",
    fontSize: 16,
    lineHeight: 25,
  },
  loginButton: {
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 10,
    backgroundColor: "#f97316",
  },
  loginButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  contact: {
    color: "#bfdbfe",
    fontSize: 14,
  },
});
