// components/ui/ActionButtons.tsx

import React from 'react';
import { IconButton, IconButtonProps } from './IconButton';
import {
  PencilIcon,
  TrashIcon,
  EllipsisVerticalIcon,
  CheckIcon,
  XMarkIcon,
  PlusIcon,
  ArrowsPointingOutIcon,
  DocumentDuplicateIcon,
} from '@heroicons/react/24/outline';

type ActionButtonProps = Omit<IconButtonProps, 'icon' | 'label'>;

export const EditButton: React.FC<ActionButtonProps> = (props) => (
  <IconButton icon={<PencilIcon />} label="Edit" variant="ghost" {...props} />
);

export const DeleteButton: React.FC<ActionButtonProps> = (props) => (
  <IconButton icon={<TrashIcon />} label="Delete" variant="ghost" {...props} />
);

export const MoreButton: React.FC<ActionButtonProps> = (props) => (
  <IconButton
    icon={<EllipsisVerticalIcon />}
    label="More options"
    variant="ghost"
    {...props}
  />
);

export const ConfirmButton: React.FC<ActionButtonProps> = (props) => (
  <IconButton icon={<CheckIcon />} label="Confirm" variant="primary" {...props} />
);

export const CancelButton: React.FC<ActionButtonProps> = (props) => (
  <IconButton icon={<XMarkIcon />} label="Cancel" variant="ghost" {...props} />
);

export const AddButton: React.FC<ActionButtonProps> = (props) => (
  <IconButton icon={<PlusIcon />} label="Add" variant="primary" {...props} />
);

export const ExpandButton: React.FC<ActionButtonProps> = (props) => (
  <IconButton
    icon={<ArrowsPointingOutIcon />}
    label="Expand"
    variant="ghost"
    {...props}
  />
);

export const DuplicateButton: React.FC<ActionButtonProps> = (props) => (
  <IconButton
    icon={<DocumentDuplicateIcon />}
    label="Duplicate"
    variant="ghost"
    {...props}
  />
);
