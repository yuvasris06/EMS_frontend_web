/**
 * Type declarations for react-organizational-chart
 * Since the library doesn't have official TypeScript types
 */

declare module 'react-organizational-chart' {
  import { ReactNode } from 'react';

  export interface TreeProps {
    children?: ReactNode;
    label?: ReactNode;
    lineWidth?: string;
    lineColor?: string;
    lineBorderRadius?: string;
    nodePadding?: string;
  }

  export interface TreeNodeProps {
    children?: ReactNode;
    label?: ReactNode;
  }

  export const Tree: React.FC<TreeProps>;
  export const TreeNode: React.FC<TreeNodeProps>;
}

