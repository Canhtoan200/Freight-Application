import React, { useState, useEffect, useCallback } from "react";
import { ScrollView, StyleSheet, Text, View, ActivityIndicator, Alert, TouchableOpacity, TextInput } from "react-native";
import { useLocalSearchParams, useRouter, useSegments } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Order = {
    OrderID: number;
    order_name?: string;
    order_dispatch_date?: string;
    goods_quantity?: number;
    goods_weight?: number;
    goods_volume?: number;
    shipping_status?: string;
    sender_name?: string;
    sender_address?: string;
    sender_phone_number?: string;
    receiver_name?: string;
    receiver_address?: string;
    receiver_phone_number?: string;
    handling_instruction?: string;
    driver_name?: string;
    driver_license_plate?: string;
    driver_phone_number?: string;
    receiving_driver_name?: string;
    receiving_driver_license_plate?: string;
    receiving_driver_phone_number?: string;
    delivery_driver_name?: string;
    delivery_driver_license_plate?: string;
    delivery_driver_phone_number?: string;
    wagon_number?: string;
    wagon_departure_date?: string;
    order_position?: string | null;
    note?: string;
};

export default function OrderManagement() {
    const router = useRouter();
    const { orderId } = useLocalSearchParams();
    const segments = useSegments();
    const isQAStaff = segments.some((segment) => String(segment) === "(QAStaffs)");
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [orderPosition, setOrderPosition] = useState("");
    const [savingPosition, setSavingPosition] = useState(false);

    const goBack = () => {
        if (router.canGoBack && router.canGoBack()) {
            router.back();
        } else {
            router.push('/');
        }
    };

    const refreshOrder = useCallback(async () => {
        if (!orderId) throw new Error("Thiếu mã đơn hàng.");
        const response = await fetch("https://freight-application-server.onrender.com/api/v1/orders/getAllOrders");
        const data = await response.json() as { data?: Order[] };
        if (!response.ok || !Array.isArray(data.data)) {
            throw new Error("Không thể tải lại chi tiết đơn hàng.");
        }
        const foundOrder = data.data.find((item) => String(item.OrderID) === String(orderId));
        if (!foundOrder) throw new Error("Không tìm thấy đơn hàng.");
        setOrder(foundOrder);
        setOrderPosition(foundOrder.order_position || "");
    }, [orderId]);

    useEffect(() => {
        let active = true;
        setLoading(true);
        refreshOrder()
            .catch((error) => {
                console.error("Không thể tải chi tiết đơn hàng:", error);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => { active = false; };
    }, [refreshOrder]);

    const saveOrderPosition = async () => {
        if (!order || savingPosition) return;
        const value = orderPosition.trim();
        if (value.length > 45) {
            Alert.alert("Dữ liệu không hợp lệ", "Vị trí đơn hàng trên toa tối đa 45 ký tự.");
            return;
        }

        setSavingPosition(true);
        try {
            const rawUser = await AsyncStorage.getItem("userToken");
            const user = rawUser ? JSON.parse(rawUser) as { token?: string } : null;
            if (!user?.token) throw new Error("Vui lòng đăng nhập lại.");

            const response = await fetch(
                `https://freight-application-server.onrender.com/api/v1/orders/qa/${order.OrderID}/position`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${user.token}`,
                    },
                    body: JSON.stringify({ order_position: value }),
                }
            );
            const body = await response.text();
            let data: { message?: string };
            try {
                data = JSON.parse(body) as { message?: string };
            } catch {
                if (response.status === 404) {
                    throw new Error("API cập nhật vị trí QA chưa được triển khai trên máy chủ.");
                }
                throw new Error(`Máy chủ trả dữ liệu không hợp lệ (HTTP ${response.status}).`);
            }
            if (!response.ok) throw new Error(data.message || "Không thể cập nhật vị trí trên toa.");

            setOrder((current) => current ? { ...current, order_position: value } : current);
            setOrderPosition(value);
            try {
                await refreshOrder();
            } catch (refreshError) {
                console.error("Đã lưu vị trí nhưng không thể tải lại đơn hàng:", refreshError);
                Alert.alert("Đã lưu vị trí", "Không thể làm mới thông tin đơn hàng. Hãy tải lại trang để xem dữ liệu mới nhất.");
                return;
            }
            Alert.alert("Thành công", "Đã cập nhật vị trí đơn hàng trên toa.");
        } catch (error) {
            console.error("Không thể cập nhật vị trí đơn hàng trên toa:", error);
            Alert.alert("Lỗi", error instanceof Error ? error.message : "Không thể cập nhật vị trí trên toa.");
        } finally {
            setSavingPosition(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#000" />
                <Text style={styles.loadingText}>Đang tải chi tiết đơn hàng...</Text>
            </View>
        );
    }

    if (!order) {
        return (
            <View style={styles.centered}>
                <Text style={styles.errorText}>Không tìm thấy đơn hàng.</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={goBack}>
                    <Text style={styles.backButtonText}>← Quay lại</Text>
                </TouchableOpacity>
            </View>
            <View style={styles.section}>
                <Text style={styles.label}>Mã đơn hàng:</Text>
                <Text style={styles.value}>{order.OrderID}</Text>
            </View>
            <View style={styles.section}>
                <Text style={styles.label}>Tên hàng hóa:</Text>
                <Text style={styles.value}>{order.order_name || "Không có"}</Text>
            </View>
            <View style={styles.section}>
                <Text style={styles.label}>Ngày giao hàng:</Text>
                <Text style={styles.value}>{order.order_dispatch_date || "Không có"}</Text>
            </View>
            <View style={styles.section}>
                <Text style={styles.label}>Số lượng hàng hóa:</Text>
                <Text style={styles.value}>{order.goods_quantity ?? "Không có"}</Text>
            </View>
            <View style={styles.section}>
                <Text style={styles.label}>Cân nặng hàng hóa:</Text>
                <Text style={styles.value}>{order.goods_weight ? `${order.goods_weight} kg` : "Không có"}</Text>
            </View>
            <View style={styles.section}>
                <Text style={styles.label}>Thể tích hàng hóa:</Text>
                <Text style={styles.value}>{order.goods_volume ? `${order.goods_volume} m³` : "Không có"}</Text>
            </View>
            <View style={styles.section}>
                <Text style={styles.label}>Trạng thái đơn hàng:</Text>
                <Text style={styles.value}>{order.shipping_status || "Không có"}</Text>
            </View>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Thông tin người gửi</Text>
                <Text style={styles.label}>Người gửi:</Text>
                <Text style={styles.value}>{order.sender_name || "Không có"}</Text>
                <Text style={styles.label}>Địa chỉ:</Text>
                <Text style={styles.value}>{order.sender_address || "Không có"}</Text>
                <Text style={styles.label}>Số điện thoại:</Text>
                <Text style={styles.value}>{order.sender_phone_number || "Không có"}</Text>
            </View>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Thông tin người nhận</Text>
                <Text style={styles.label}>Người nhận:</Text>
                <Text style={styles.value}>{order.receiver_name || "Không có"}</Text>
                <Text style={styles.label}>Địa chỉ:</Text>
                <Text style={styles.value}>{order.receiver_address || "Không có"}</Text>
                <Text style={styles.label}>Số điện thoại:</Text>
                <Text style={styles.value}>{order.receiver_phone_number || "Không có"}</Text>
            </View>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Thông tin tài xế nhận hàng</Text>
                <Text style={styles.label}>Tài xế:</Text>
                <Text style={styles.value}>{order.receiving_driver_name || order.driver_name || "Chưa có"}</Text>
                <Text style={styles.label}>Biển số:</Text>
                <Text style={styles.value}>{order.receiving_driver_license_plate || order.driver_license_plate || "Chưa có"}</Text>
                <Text style={styles.label}>Số điện thoại tài xế:</Text>
                <Text style={styles.value}>{order.receiving_driver_phone_number || order.driver_phone_number || "Chưa có"}</Text>
            </View>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Thông tin tài xế giao hàng</Text>
                <Text style={styles.label}>Tài xế:</Text>
                <Text style={styles.value}>{order.delivery_driver_name || "Chưa có"}</Text>
                <Text style={styles.label}>Biển số:</Text>
                <Text style={styles.value}>{order.delivery_driver_license_plate || "Chưa có"}</Text>
                <Text style={styles.label}>Số điện thoại tài xế:</Text>
                <Text style={styles.value}>{order.delivery_driver_phone_number || "Chưa có"}</Text>
                <Text style={styles.label}>Hướng xử lý:</Text>
                <Text style={styles.value}>{order.handling_instruction || "Không có"}</Text>
                <Text style={styles.label}>Số toa:</Text>
                <Text style={styles.value}>{order.wagon_number || "Chưa có"}</Text>
                <Text style={styles.label}>Ngày chạy:</Text>
                <Text style={styles.value}>{order.wagon_departure_date || "Chưa có"}</Text>
            </View>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Vị trí đơn hàng trên toa</Text>
                <Text style={styles.label}>Vị trí đã lưu:</Text>
                <Text style={styles.value}>{order.order_position || "Chưa cập nhật"}</Text>
                {isQAStaff && (
                    <>
                    <Text style={styles.label}>Chỉnh sửa vị trí:</Text>
                    <TextInput
                        style={styles.positionInput}
                        value={orderPosition}
                        onChangeText={setOrderPosition}
                        placeholder="Nhập vị trí đơn hàng trên toa"
                        maxLength={45}
                        accessibilityLabel="Vị trí đơn hàng trên toa"
                    />
                    <TouchableOpacity
                        style={[styles.savePositionButton, savingPosition && styles.disabledButton]}
                        onPress={saveOrderPosition}
                        disabled={savingPosition}
                    >
                        <Text style={styles.savePositionButtonText}>
                            {savingPosition ? "Đang lưu..." : "Lưu vị trí"}
                        </Text>
                    </TouchableOpacity>
                    </>
                )}
            </View>
            <View style={styles.section}>
                <Text style={styles.label}>Ghi chú:</Text>
                <Text style={styles.value}>{order.note || "Không có"}</Text>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        backgroundColor: '#fff',
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#fff',
    },
    loadingText: {
        marginTop: 12,
        color: '#333',
    },
    errorText: {
        color: '#d00',
        textAlign: 'center',
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 16,
        textAlign: 'center',
    },
    section: {
        marginBottom: 16,
        padding: 12,
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        backgroundColor: '#fafafa',
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 8,
    },
    header: {
        marginBottom: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    label: {
        fontWeight: '600',
        marginTop: 8,
    },
    value: {
        marginTop: 4,
        color: '#333',
    },
    backButton: {
        paddingVertical: 6,
        paddingHorizontal: 10,
        backgroundColor: '#007AFF',
        borderRadius: 6,
        alignSelf: 'flex-start',
    },
    backButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 14,
    },
    positionInput: {
        minHeight: 42,
        marginTop: 8,
        paddingHorizontal: 10,
        borderWidth: 1,
        borderColor: '#bbb',
        borderRadius: 6,
        backgroundColor: '#fff',
        color: '#333',
    },
    savePositionButton: {
        marginTop: 10,
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 6,
        alignItems: 'center',
        backgroundColor: '#007AFF',
    },
    disabledButton: {
        opacity: 0.6,
    },
    savePositionButtonText: {
        color: '#fff',
        fontWeight: '600',
    },
});
