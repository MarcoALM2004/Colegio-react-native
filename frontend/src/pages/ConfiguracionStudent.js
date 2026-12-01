import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { studentProfile } from '../data/studentMockData';
import { Page, Card, Button, colors } from '../components/StudentUI';

const sections = [
  { id: 'Cuenta', icon: 'person-outline' },
  { id: 'Notificaciones', icon: 'notifications-outline' },
  { id: 'Privacidad', icon: 'shield-checkmark-outline' },
  { id: 'Idioma', icon: 'language-outline' },
];

export default function ConfiguracionStudent() {
  const [section, setSection] = useState('Cuenta');
  const [alerts, setAlerts] = useState({
    tareas: true,
    mensajes: true,
    calificaciones: true,
  });
  const [correo, setCorreo] = useState(studentProfile.correo || '');
  const [saved, setSaved] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSave = () => {
    const email = correo.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      Alert.alert('Correo no válido', 'Ingresa un correo electrónico válido.');
      return;
    }

    // El perfil del estudiante aún no dispone de una operación de actualización
    // conectada al backend. No se muestra un falso mensaje de guardado.
    Alert.alert(
      'Pendiente de conexión',
      'El correo se ha validado, pero el backend todavía no permite guardar este cambio.'
    );
    setSaved(false);
  };

  const handlePasswordChange = () => {
    Alert.alert(
      'Cambio de contraseña',
      'Por seguridad, solicita el cambio de tu contraseña a la dirección del colegio o a una persona autorizada. No compartas tu contraseña con otras personas.'
    );
  };

  const updateAlert = (key, value) => {
    setAlerts((previous) => ({ ...previous, [key]: value }));
  };

  return (
    <Page
      title="Configuración"
      subtitle="Administra tu cuenta y tus preferencias."
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabs}
      >
        {sections.map((item) => {
          const active = section === item.id;
          return (
            <TouchableOpacity
              key={item.id}
              onPress={() => setSection(item.id)}
              activeOpacity={0.8}
              style={[styles.tab, active && styles.tabActive]}
            >
              <Ionicons
                name={item.icon}
                size={17}
                color={active ? '#FFFFFF' : colors.muted}
              />
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {item.id}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <Card style={styles.panel}>
        {section === 'Cuenta' && (
          <>
            <View style={styles.sectionHeader}>
              <View style={styles.iconBox}>
                <Ionicons name="person-outline" size={20} color={colors.blue} />
              </View>
              <View style={styles.headingCopy}>
                <Text style={styles.sectionTitle}>Información de la cuenta</Text>
                <Text style={styles.description}>Consulta tus datos personales y seguridad.</Text>
              </View>
            </View>

            <Text style={styles.label}>Nombre completo</Text>
            <TextInput
              editable={false}
              value={`${studentProfile.nombres || ''} ${studentProfile.apellidos || ''}`.trim()}
              style={[styles.input, styles.disabledInput]}
              placeholder="Nombre del estudiante"
            />

            <Text style={styles.label}>Correo electrónico</Text>
            <TextInput
              value={correo}
              onChangeText={(value) => {
                setCorreo(value);
                setSaved(false);
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.input}
              placeholder="correo@ejemplo.com"
              placeholderTextColor="#9AA5B5"
            />
            <Text style={styles.helper}>Este correo se podrá actualizar cuando esté habilitada la operación en el servidor.</Text>

            <View style={styles.divider} />
            <View style={styles.passwordHeader}>
              <View style={styles.headingCopy}>
                <Text style={styles.sectionTitle}>Seguridad de la cuenta</Text>
                <Text style={styles.description}>Protege el acceso a tu cuenta.</Text>
              </View>
              <Ionicons name="lock-closed-outline" size={21} color={colors.blue} />
            </View>

            <View style={styles.passwordSummary}>
              <View style={styles.passwordSummaryLeft}>
                <Ionicons name="key-outline" size={19} color={colors.muted} />
                <View style={styles.headingCopy}>
                  <Text style={styles.passwordTitle}>Contraseña</Text>
                  <Text style={styles.helper}>Actualiza tu clave de acceso.</Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => setShowPasswordForm((value) => !value)}
                style={styles.changeButton}
                activeOpacity={0.75}
              >
                <Text style={styles.changeText}>{showPasswordForm ? 'Cancelar' : 'Cambiar'}</Text>
                <Ionicons name={showPasswordForm ? 'chevron-up' : 'chevron-down'} size={16} color={colors.blue} />
              </TouchableOpacity>
            </View>

            {showPasswordForm && (
              <View style={styles.passwordForm}>
                <Text style={styles.label}>Contraseña actual</Text>
                <PasswordInput value={currentPassword} onChangeText={setCurrentPassword} visible={showCurrent} onToggle={() => setShowCurrent((v) => !v)} placeholder="Ingresa tu contraseña actual" />

                <Text style={styles.label}>Nueva contraseña</Text>
                <PasswordInput value={newPassword} onChangeText={setNewPassword} visible={showNew} onToggle={() => setShowNew((v) => !v)} placeholder="Mínimo 8 caracteres" />

                <Text style={styles.label}>Confirmar nueva contraseña</Text>
                <PasswordInput value={confirmPassword} onChangeText={setConfirmPassword} visible={showConfirm} onToggle={() => setShowConfirm((v) => !v)} placeholder="Repite la nueva contraseña" />

                <View style={styles.infoBox}>
                  <Ionicons name="information-circle-outline" size={18} color="#9A6700" />
                  <Text style={styles.infoText}>Por seguridad, no puedes cambiar tu contraseña desde la aplicación. Solicita el cambio a la dirección del colegio o a una persona autorizada.</Text>
                </View>
                <Button title="Ver instrucciones" icon="information-circle-outline" onPress={handlePasswordChange} />
              </View>
            )}

            <View style={styles.saveButton}>
              <Button title="Guardar cambios" icon="checkmark" onPress={handleSave} />
            </View>
          </>
        )}

        {section === 'Notificaciones' && (
          <>
            <SectionIntro title="Notificaciones" description="Elige qué novedades deseas recibir." icon="notifications-outline" />
            <PreferenceRow title="Tareas y actividades" description="Avisos sobre nuevas tareas y entregas." value={alerts.tareas} onChange={(v) => updateAlert('tareas', v)} />
            <PreferenceRow title="Mensajes de docentes" description="Notificaciones de mensajes recibidos." value={alerts.mensajes} onChange={(v) => updateAlert('mensajes', v)} />
            <PreferenceRow title="Calificaciones publicadas" description="Avisos cuando se publiquen tus notas." value={alerts.calificaciones} onChange={(v) => updateAlert('calificaciones', v)} />
            <Text style={styles.helper}>Estas preferencias se mantienen localmente en esta pantalla; todavía no se sincronizan con el servidor.</Text>
          </>
        )}

        {section === 'Privacidad' && (
          <>
            <SectionIntro title="Privacidad" description="Información sobre la visibilidad de tu cuenta." icon="shield-checkmark-outline" />
            <View style={styles.privacyBox}>
              <Ionicons name="shield-checkmark" size={24} color="#16845B" />
              <View style={styles.headingCopy}>
                <Text style={styles.passwordTitle}>Cuenta protegida</Text>
                <Text style={styles.description}>Tu perfil está destinado a docentes y personal autorizado del colegio.</Text>
              </View>
            </View>
            <PreferenceRow title="Mostrar correo a docentes" description="El control de visibilidad depende de la configuración del colegio." value={false} onChange={() => Alert.alert('Opción administrada', 'Esta preferencia no se puede modificar desde la aplicación.')} disabled />
          </>
        )}

        {section === 'Idioma' && (
          <>
            <SectionIntro title="Idioma y zona horaria" description="Preferencias regionales de la aplicación." icon="language-outline" />
            <Text style={styles.label}>Idioma</Text>
            <View style={styles.select}>
              <Ionicons name="globe-outline" size={18} color={colors.blue} />
              <Text style={styles.selectText}>Español (Perú)</Text>
              <Text style={styles.fixedTag}>Predeterminado</Text>
            </View>
            <Text style={styles.label}>Zona horaria</Text>
            <View style={styles.select}>
              <Ionicons name="time-outline" size={18} color={colors.blue} />
              <Text style={styles.selectText}>UTC-05:00 · Lima</Text>
              <Text style={styles.fixedTag}>Predeterminado</Text>
            </View>
          </>
        )}
      </Card>
    </Page>
  );
}

function PasswordInput({ value, onChangeText, visible, onToggle, placeholder }) {
  return (
    <View style={styles.passwordInputWrap}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={!visible}
        autoCapitalize="none"
        autoCorrect={false}
        placeholder={placeholder}
        placeholderTextColor="#9AA5B5"
        style={styles.passwordInput}
      />
      <TouchableOpacity onPress={onToggle} hitSlop={10} style={styles.eyeButton}>
        <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={19} color={colors.muted} />
      </TouchableOpacity>
    </View>
  );
}

function SectionIntro({ title, description, icon }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.iconBox}>
        <Ionicons name={icon} size={20} color={colors.blue} />
      </View>
      <View style={styles.headingCopy}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
    </View>
  );
}

function PreferenceRow({ title, description, value, onChange, disabled = false }) {
  return (
    <View style={styles.preferenceRow}>
      <View style={styles.preferenceCopy}>
        <Text style={styles.preferenceTitle}>{title}</Text>
        {!!description && <Text style={styles.description}>{description}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        trackColor={{ false: '#DCE2EA', true: '#93B8FA' }}
        thumbColor={value ? colors.blue : '#FFFFFF'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 14,
    paddingRight: 8,
  },
  tab: {
    minHeight: 42,
    paddingHorizontal: 13,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  tabActive: {
    backgroundColor: colors.blue,
    borderColor: colors.blue,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#617087',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  panel: {
    width: '100%',
    padding: 16,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginBottom: 18,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#EAF1FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headingCopy: {
    flex: 1,
    minWidth: 0,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
  },
  description: {
    fontSize: 12,
    lineHeight: 17,
    color: '#718096',
    marginTop: 3,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#526176',
    marginBottom: 7,
    marginTop: 13,
  },
  input: {
    minHeight: 47,
    borderWidth: 1,
    borderColor: '#E0E6EE',
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text,
    backgroundColor: '#FFFFFF',
  },
  disabledInput: {
    backgroundColor: '#F3F5F8',
    color: '#718096',
  },
  helper: {
    fontSize: 11,
    lineHeight: 16,
    color: colors.muted,
    marginTop: 6,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 20,
  },
  passwordHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  passwordSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F7F9FC',
    borderWidth: 1,
    borderColor: colors.border,
  },
  passwordSummaryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  passwordTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  changeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 8,
    paddingHorizontal: 5,
  },
  changeText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.blue,
  },
  passwordForm: {
    paddingTop: 8,
  },
  passwordInputWrap: {
    minHeight: 47,
    borderWidth: 1,
    borderColor: '#E0E6EE',
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  passwordInput: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text,
  },
  eyeButton: {
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#FFF8E7',
    borderColor: '#F3D58B',
    borderWidth: 1,
    borderRadius: 10,
    padding: 11,
    marginTop: 15,
    marginBottom: 13,
  },
  infoText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
    color: '#795600',
  },
  saveButton: {
    marginTop: 18,
  },
  preferenceRow: {
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF1F5',
  },
  preferenceCopy: {
    flex: 1,
    minWidth: 0,
    paddingRight: 8,
  },
  preferenceTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  privacyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#EFFAF5',
    borderRadius: 12,
    padding: 13,
    marginBottom: 10,
  },
  select: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#E0E6EE',
    paddingHorizontal: 12,
    borderRadius: 11,
    marginBottom: 5,
  },
  selectText: {
    flex: 1,
    fontSize: 13,
    color: colors.text,
  },
  fixedTag: {
    fontSize: 10,
    color: colors.muted,
  },
});
