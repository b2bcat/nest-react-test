import {
  App,
  Button,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
} from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { api } from '../api/client';
import type {
  CreateWorkLogEntryRequest,
  Executor,
  MeasurementUnit,
  WorkLogEntry,
  WorkType,
} from '../api/types';

const OTHER = '__other__';

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  entry?: WorkLogEntry | null;
}

export function EntryForm({ open, onClose, onCreated, entry }: Props) {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [workTypes, setWorkTypes] = useState<WorkType[]>([]);
  const [units, setUnits] = useState<MeasurementUnit[]>([]);
  const [executors, setExecutors] = useState<Executor[]>([]);
  const [unitMode, setUnitMode] = useState<string>();
  const [executorMode, setExecutorMode] = useState<string>();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    void Promise.all([
      api.get<WorkType[]>('/work-types'),
      api.get<MeasurementUnit[]>('/measurement-units'),
      api.get<Executor[]>('/executors'),
    ]).then(([wt, u, ex]) => {
      setWorkTypes(wt.data);
      setUnits(u.data);
      setExecutors(ex.data);
    });
  }, [open]);

  useEffect(() => {
    if (!open) return;

    if (entry) {
      const unitInCatalog = units.some((u) => u.name === entry.unit);
      const executorInCatalog = executors.some((e) => e.fullName === entry.executorName);
      form.setFieldsValue({
        performedOn: dayjs(entry.performedOn),
        workTypeId: entry.workType.id,
        volume: entry.volume,
        unitSelect: unitInCatalog ? entry.unit : OTHER,
        unitOther: unitInCatalog ? undefined : entry.unit,
        executorSelect: executorInCatalog ? entry.executorName : OTHER,
        executorOther: executorInCatalog ? undefined : entry.executorName,
      });
      setUnitMode(unitInCatalog ? entry.unit : OTHER);
      setExecutorMode(executorInCatalog ? entry.executorName : OTHER);
    } else {
      form.resetFields();
      form.setFieldsValue({ performedOn: dayjs() });
      setUnitMode(undefined);
      setExecutorMode(undefined);
    }
  }, [entry, open, form, units, executors]);

  const submit = async () => {
    try {
      const values = await form.validateFields();
      const unit =
        values.unitSelect === OTHER ? values.unitOther?.trim() : values.unitSelect;
      const executorName =
        values.executorSelect === OTHER
          ? values.executorOther?.trim()
          : values.executorSelect;

      const body: CreateWorkLogEntryRequest = {
        performedOn: values.performedOn.format('YYYY-MM-DD'),
        workTypeId: values.workTypeId,
        volume: values.volume,
        unit,
        executorName,
      };

      setSaving(true);
      if (entry) {
        await api.patch(`/work-log-entries/${entry.id}`, body);
        message.success('Запись обновлена');
      } else {
        await api.post('/work-log-entries', body);
        message.success('Запись добавлена');
      }
      onCreated();
      onClose();
      form.resetFields();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string | string[] } } })?.response
          ?.data?.message ?? 'Ошибка сохранения';
      message.error(Array.isArray(msg) ? msg.join(', ') : String(msg));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={entry ? 'Редактировать запись' : 'Новая запись'}
      open={open}
      onCancel={onClose}
      onOk={() => void submit()}
      confirmLoading={saving}
      okText="Сохранить"
      cancelText="Отмена"
      destroyOnHidden
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="performedOn"
          label="Дата"
          rules={[{ required: true, message: 'Укажите дату' }]}
        >
          <DatePicker style={{ width: '100%' }} format="DD.MM.YYYY" />
        </Form.Item>
        <Form.Item
          name="workTypeId"
          label="Вид работ"
          rules={[{ required: true, message: 'Выберите вид работ' }]}
        >
          <Select
            options={workTypes.map((w) => ({ value: w.id, label: w.name }))}
            placeholder="Выберите из списка"
          />
        </Form.Item>
        <Form.Item
          name="volume"
          label="Объём"
          rules={[{ required: true, message: 'Укажите объём' }]}
        >
          <InputNumber min={0.001} step={0.1} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item
          name="unitSelect"
          label="Единица измерения"
          rules={[{ required: true, message: 'Выберите единицу' }]}
        >
          <Select
            onChange={setUnitMode}
            options={[
              ...units.map((u) => ({ value: u.name, label: u.name })),
              { value: OTHER, label: 'Другое' },
            ]}
          />
        </Form.Item>
        {unitMode === OTHER && (
          <Form.Item
            name="unitOther"
            label="Другая единица"
            rules={[
              { required: true, message: 'Введите единицу' },
              { min: 1, max: 32 },
            ]}
          >
            <Input maxLength={32} />
          </Form.Item>
        )}
        <Form.Item
          name="executorSelect"
          label="Исполнитель"
          rules={[{ required: true, message: 'Выберите исполнителя' }]}
        >
          <Select
            onChange={setExecutorMode}
            options={[
              ...executors.map((e) => ({ value: e.fullName, label: e.fullName })),
              { value: OTHER, label: 'Другое' },
            ]}
          />
        </Form.Item>
        {executorMode === OTHER && (
          <Form.Item
            name="executorOther"
            label="ФИО исполнителя"
            rules={[
              { required: true, message: 'Введите ФИО' },
              { min: 2, max: 200 },
            ]}
          >
            <Input maxLength={200} />
          </Form.Item>
        )}
      </Form>
    </Modal>
  );
}
