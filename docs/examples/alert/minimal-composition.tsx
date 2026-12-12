import {
  Alert,
  AlertContent,
  AlertIcon,
  Text,
} from '@vega-ui/react';
import { CircleCheckIcon } from '@vega-ui/icons';

export default function MinimalComposition() {
  return (
    <Alert variant='success' style={{ width: '100%' }}>
      <AlertIcon><CircleCheckIcon /></AlertIcon>
      <AlertContent>
        <Text>Saved</Text>
        <Text textStyle='body-sm'>Profile updated successfully.</Text>
      </AlertContent>
    </Alert>
  );
}
