import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, FONT_SIZES, API_BASE_URL } from './constants';

export default function AdminProductFormScreen({ onBack, editProduct = null }) {
    const [name, setName] = useState(editProduct?.name || '');
    const [description, setDescription] = useState(editProduct?.description || '');
    const [price, setPrice] = useState(editProduct?.price?.toString() || '');
    const [stock, setStock] = useState(editProduct?.stock?.toString() || '');
    const [categoryId, setCategoryId] = useState(editProduct?.categoryId || null);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/categories/active`);
            const data = await response.json();
            setCategories(data);
            if (!categoryId && data.length > 0) {
                setCategoryId(data[0].id);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const handleSave = async () => {
        if (!name || !price || !stock || !categoryId) {
            Alert.alert('Validation Error', 'Please fill in all required fields');
            return;
        }

        setLoading(true);
        try {
            const productData = {
                name,
                description,
                price: parseFloat(price),
                stock: parseInt(stock),
                categoryId,
                active: true,
            };

            const url = editProduct
                ? `${API_BASE_URL}/products/${editProduct.id}`
                : `${API_BASE_URL}/products`;

            const method = editProduct ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(productData),
            });

            if (response.ok) {
                Alert.alert('Success', `Product ${editProduct ? 'updated' : 'created'} successfully!`);
                onBack();
            } else {
                throw new Error('Failed to save product');
            }
        } catch (error) {
            console.error('Error saving product:', error);
            Alert.alert('Error', 'Failed to save product. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={[COLORS.secondary, COLORS.primary]}
                style={styles.header}
            >
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <Text style={styles.backButtonText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>
                    {editProduct ? 'Edit Product' : 'Add New Product'}
                </Text>
            </LinearGradient>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Product Name *</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter product name"
                        value={name}
                        onChangeText={setName}
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Description</Text>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Enter product description"
                        value={description}
                        onChangeText={setDescription}
                        multiline
                        numberOfLines={4}
                    />
                </View>

                <View style={styles.row}>
                    <View style={[styles.inputGroup, { flex: 1, marginRight: SPACING.sm }]}>
                        <Text style={styles.label}>Price (₹) *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="0.00"
                            value={price}
                            onChangeText={setPrice}
                            keyboardType="decimal-pad"
                        />
                    </View>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>Stock *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="0"
                            value={stock}
                            onChangeText={setStock}
                            keyboardType="number-pad"
                        />
                    </View>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Category *</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {categories.map((cat) => (
                            <TouchableOpacity
                                key={cat.id}
                                style={[
                                    styles.categoryChip,
                                    categoryId === cat.id && styles.categoryChipActive,
                                ]}
                                onPress={() => setCategoryId(cat.id)}
                            >
                                <Text
                                    style={[
                                        styles.categoryChipText,
                                        categoryId === cat.id && styles.categoryChipTextActive,
                                    ]}
                                >
                                    {cat.name}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                <TouchableOpacity
                    style={styles.saveButton}
                    onPress={handleSave}
                    disabled={loading}
                >
                    <LinearGradient
                        colors={[COLORS.primary, COLORS.secondary]}
                        style={styles.saveButtonGradient}
                    >
                        {loading ? (
                            <ActivityIndicator color={COLORS.white} />
                        ) : (
                            <Text style={styles.saveButtonText}>
                                {editProduct ? 'Update Product' : 'Create Product'}
                            </Text>
                        )}
                    </LinearGradient>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        paddingTop: 50,
        paddingBottom: SPACING.md,
        paddingHorizontal: SPACING.md,
    },
    backButton: {
        marginBottom: SPACING.sm,
    },
    backButtonText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.md,
        fontWeight: '600',
    },
    headerTitle: {
        fontSize: FONT_SIZES.xxl,
        fontWeight: 'bold',
        color: COLORS.white,
    },
    content: {
        flex: 1,
        padding: SPACING.md,
    },
    inputGroup: {
        marginBottom: SPACING.lg,
    },
    label: {
        fontSize: FONT_SIZES.md,
        fontWeight: '600',
        color: COLORS.text.primary,
        marginBottom: SPACING.sm,
    },
    input: {
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.md,
        padding: SPACING.md,
        fontSize: FONT_SIZES.md,
        color: COLORS.text.primary,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    row: {
        flexDirection: 'row',
    },
    categoryChip: {
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        borderRadius: RADIUS.lg,
        backgroundColor: COLORS.background,
        marginRight: SPACING.sm,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    categoryChipActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    categoryChipText: {
        color: COLORS.text.secondary,
        fontWeight: '600',
    },
    categoryChipTextActive: {
        color: COLORS.white,
    },
    saveButton: {
        marginTop: SPACING.md,
        marginBottom: SPACING.xl,
        borderRadius: RADIUS.md,
        overflow: 'hidden',
    },
    saveButtonGradient: {
        padding: SPACING.lg,
        alignItems: 'center',
    },
    saveButtonText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.lg,
        fontWeight: 'bold',
    },
});
