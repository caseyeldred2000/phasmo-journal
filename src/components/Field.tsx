import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { colors, fonts } from '../lib/theme';

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.inkSoft}
        accessibilityLabel={label}
        {...props}
        style={[s.input, props.style]}
      />
    </View>
  );
}

export function InkButton({
  label,
  onPress,
  disabled,
  outline,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  outline?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      aria-disabled={!!disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.btn, outline && s.btnOutline, disabled && { opacity: 0.5 }, pressed && !disabled && { opacity: 0.75, transform: [{ scale: 0.98 }] }]}
    >
      <Text style={[s.btnText, outline && { color: colors.ink }]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  label: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.inkSoft },
  input: {
    minHeight: 46,
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.paperCard,
  },
  btn: { minHeight: 48, paddingHorizontal: 16, borderRadius: 12, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  btnOutline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.ink },
  btnText: { fontFamily: fonts.handBold, fontSize: 18, color: colors.paper },
});
