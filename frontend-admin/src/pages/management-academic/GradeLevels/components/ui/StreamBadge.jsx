import React from 'react';
import { useTranslation } from 'react-i18next';
import { getStreamMeta } from '../../utils/gradeLevelStreams';

const StreamBadge = ({ stream }) => {
  const { t } = useTranslation();
  const { label, Icon, badgeClass, iconClass } = getStreamMeta(stream, t);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset transition-colors ${badgeClass}`}
    >
      <Icon className={`h-3 w-3 shrink-0 ${iconClass}`} />
      {label}
    </span>
  );
};

export default StreamBadge;