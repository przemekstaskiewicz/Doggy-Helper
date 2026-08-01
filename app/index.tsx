import { Stack } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  FormField,
  Header,
  LoadingState,
  Modal,
  ScreenContainer,
  TextInput,
} from '@/components/ui';
import { t } from '@/locales';
import { colors, radius, spacing, textStyles } from '@/theme';
import { formatAge } from '@/utils/dogAge';
import { formatDate, today } from '@/utils/date';
import { suggestNextDueDate } from '@/utils/dueDates';
import { calculateWeightChange, formatWeightChange } from '@/utils/weight';

/**
 * Ekran-piaskownica dla design systemu (etap 0).
 *
 * Pokazuje wszystkie komponenty wielokrotnego użytku w jednym miejscu, żeby dało się
 * ocenić spójność wyglądu bez klikania po całej aplikacji.
 *
 * Etap 1 zastępuje ten plik przekierowaniem zależnym od stanu sesji, a piaskownica
 * przenosi się pod trasę deweloperską.
 */
export default function DesignSystemSandbox() {
  const [name, setName] = useState('');
  const [showError, setShowError] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const dzis = today();
  const weightChange = calculateWeightChange(12.4, 12);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenContainer scrollable>
        <Header title={t('sandbox.title')} subtitle={t('sandbox.subtitle')} />

        <Section title={t('sandbox.buttons')}>
          <Button title={t('common.save')} onPress={() => undefined} />
          <Button title={t('common.edit')} onPress={() => undefined} variant="secondary" />
          <Button title={t('common.cancel')} onPress={() => undefined} variant="ghost" />
          <Button title={t('common.delete')} onPress={() => undefined} variant="danger" />
          <Button title={t('common.loading')} onPress={() => undefined} loading />
          <Button title={t('common.confirm')} onPress={() => undefined} disabled />
          <Button title={t('dogs.addFirst')} onPress={() => undefined} size="lg" fullWidth />
        </Section>

        <Section title={t('sandbox.inputs')}>
          <FormField
            label={t('sandbox.sampleLabel')}
            hint={t('sandbox.sampleHint')}
            error={showError ? t('sandbox.sampleError') : undefined}
          >
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={t('sandbox.samplePlaceholder')}
              hasError={showError}
            />
          </FormField>

          <FormField label={t('dogs.notes')} optional>
            <TextInput multiline numberOfLines={3} placeholder={t('dogs.notes')} />
          </FormField>

          <Button
            title={showError ? t('common.close') : t('sandbox.sampleError')}
            onPress={() => setShowError((value) => !value)}
            variant="secondary"
          />
        </Section>

        <Section title={t('sandbox.cards')}>
          <Card>
            <Text style={textStyles.h3}>{t('sandbox.cardTitle')}</Text>
            <Text style={textStyles.bodySmall}>{t('sandbox.cardBody')}</Text>
          </Card>

          <Card onPress={() => undefined} accessibilityLabel={t('sandbox.cardPressable')}>
            <Text style={textStyles.bodyStrong}>Fela</Text>
            <Text style={textStyles.bodySmall}>
              {formatAge('2022-03-14', dzis)} · {formatDate(dzis)}
            </Text>
            <Text style={textStyles.bodySmall}>
              {t('weight.change')}: {formatWeightChange(weightChange)}
            </Text>
            <Text style={textStyles.caption}>
              {t('health.nextDueDate')}:{' '}
              {formatDate(suggestNextDueDate('vaccination', dzis) ?? dzis)}
            </Text>
          </Card>
        </Section>

        <Section title={t('sandbox.badges')}>
          <View style={styles.row}>
            <Badge label={t('health.type.vaccination')} tone="success" />
            <Badge label={t('reminders.overdue')} tone="danger" />
            <Badge label={t('healthProfile.severityModerate')} tone="warning" />
            <Badge label={t('health.type.vet_visit')} tone="info" />
            <Badge label={t('health.type.note')} />
          </View>
        </Section>

        <Section title={t('sandbox.states')}>
          <View style={styles.stateBox}>
            <LoadingState />
          </View>
          <View style={styles.stateBox}>
            <EmptyState
              title={t('dogs.emptyTitle')}
              description={t('dogs.emptyDescription')}
              actionLabel={t('dogs.addFirst')}
              onAction={() => undefined}
            />
          </View>
          <View style={styles.stateBox}>
            <ErrorState onRetry={() => undefined} />
          </View>
        </Section>

        <Section title={t('sandbox.modal')}>
          <Button title={t('sandbox.openModal')} onPress={() => setModalVisible(true)} />
        </Section>

        <Text style={[textStyles.caption, styles.disclaimer]}>{t('app.disclaimerShort')}</Text>
      </ScreenContainer>

      <Modal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={t('sandbox.modalTitle')}
        footer={
          <Button title={t('common.close')} onPress={() => setModalVisible(false)} fullWidth />
        }
      >
        <Text style={textStyles.body}>{t('sandbox.modalBody')}</Text>
      </Modal>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={textStyles.label}>{title.toUpperCase()}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
  },
  sectionBody: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  stateBox: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    minHeight: 200,
  },
  disclaimer: {
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
});
