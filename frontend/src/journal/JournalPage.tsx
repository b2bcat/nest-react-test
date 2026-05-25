import {
  App,
  Button,
  DatePicker,
  Empty,
  Space,
  Table,
  Typography,
} from 'antd';
import { isAxiosError } from 'axios';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { useState } from 'react';
import type { WorkLogEntry } from '../api/types';
import { api } from '../api/client';
import { EntryForm } from './EntryForm';
import { useJournal } from './useJournal';

export function JournalPage() {
  const { message, modal } = App.useApp();
  const {
    entries,
    loading,
    date,
    setDate,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    sort,
    setSort,
    load,
    clearDateFilter,
    resetToToday,
  } = useJournal();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<WorkLogEntry | null>(null);

  const columns: ColumnsType<WorkLogEntry> = [
    {
      title: 'Дата',
      dataIndex: 'performedOn',
      render: (v: string) => dayjs(v).format('DD.MM.YYYY'),
    },
    { title: 'Вид работ', dataIndex: ['workType', 'name'] },
    { title: 'Объём', dataIndex: 'volume' },
    { title: 'Ед. изм.', dataIndex: 'unit' },
    { title: 'Исполнитель', dataIndex: 'executorName' },
    {
      title: 'Действия',
      key: 'actions',
      render: (_, record) =>
        record.canMutate ? (
          <Space>
            <Button
              size="small"
              onClick={() => {
                setEditing(record);
                setFormOpen(true);
              }}
            >
              Изменить
            </Button>
            <Button
              size="small"
              danger
              onClick={() => {
                modal.confirm({
                  title: 'Удалить запись?',
                  okText: 'Удалить',
                  okType: 'danger',
                  cancelText: 'Отмена',
                  onOk: async () => {
                    try {
                      await api.delete(`/work-log-entries/${record.id}`);
                      message.success('Запись удалена');
                      await load();
                    } catch (err) {
                      const text = isAxiosError(err)
                        ? err.response?.status === 403
                          ? 'Нет прав на удаление этой записи'
                          : 'Не удалось удалить запись'
                        : 'Не удалось удалить запись';
                      message.error(text);
                      throw err;
                    }
                  },
                });
              }}
            >
              Удалить
            </Button>
          </Space>
        ) : null,
    },
  ];

  return (
    <div>
      <Typography.Title level={4}>Журнал работ</Typography.Title>
      <Space wrap style={{ marginBottom: 16 }}>
        <DatePicker
          value={date ? dayjs(date) : null}
          onChange={(d) => setDate(d ? d.format('YYYY-MM-DD') : undefined)}
          placeholder="Дата"
          allowClear
        />
        <DatePicker.RangePicker
          value={
            dateFrom && dateTo ? [dayjs(dateFrom), dayjs(dateTo)] : null
          }
          onChange={(range) => {
            setDate(undefined);
            setDateFrom(range?.[0]?.format('YYYY-MM-DD'));
            setDateTo(range?.[1]?.format('YYYY-MM-DD'));
          }}
        />
        <Button onClick={resetToToday}>Сегодня</Button>
        <Button onClick={clearDateFilter}>Все даты</Button>
        <Button onClick={() => setSort(sort === 'desc' ? 'asc' : 'desc')}>
          Сортировка: {sort === 'desc' ? '↓' : '↑'}
        </Button>
        <Button type="primary" onClick={() => { setEditing(null); setFormOpen(true); }}>
          Добавить запись
        </Button>
      </Space>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={entries}
        loading={loading}
        locale={{
          emptyText: (
            <Empty description="Нет записей за выбранный период" />
          ),
        }}
      />

      <EntryForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditing(null); }}
        onCreated={() => void load()}
        entry={editing}
      />
    </div>
  );
}
