/**
 * 极简淡蓝时间选择器适配层（薄封装，核心组件已迁至 ui/DateTimePickers.jsx）
 */
import {
  closeTimePicker,
  formatHm,
  mountDateTimePickers,
  openTimePicker,
  parseHm,
} from '../../ui/DateTimePickers.jsx';

export { parseHm, formatHm, openTimePicker, closeTimePicker };

export function initTimePickerModal(container) {
  mountDateTimePickers(container);
}
