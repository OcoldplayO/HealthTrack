/**
 * 极简黑白/淡蓝日历选择器适配层（薄封装，核心组件已迁至 ui/DateTimePickers.jsx）
 */
import {
  buildMonthGrid,
  closeDatePicker,
  mountDateTimePickers,
  openDatePicker,
} from '../../ui/DateTimePickers.jsx';

export { buildMonthGrid, openDatePicker, closeDatePicker };

export function initDatePickerModal(container) {
  mountDateTimePickers(container);
}
