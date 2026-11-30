import type { ProviderRequestProfile, ProviderRequestProfiles } from '@/api'

const ROTATE_IMMEDIATELY = 'rotate_immediately'

export function isValidInstallationSeed(value: unknown) {
  return value == null || value === '' || (typeof value === 'string' && value.length === 36 && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(value))
}

export function decodeKeyProfiles(profiles: ProviderRequestProfiles) {
  const { openai, ...others } = profiles
  if (!openai)
    return { profiles: others, installationSeed: '', rotateImmediatelyOnCapacityError: false }

  if (openai.inherit && typeof openai.inherit === 'object') {
    const seed = 'installationSeed' in openai.inherit && openai.inherit.installationSeed
    return {
      profiles: others,
      installationSeed: typeof seed === 'string'
        ? seed
        : '',
      rotateImmediatelyOnCapacityError: 'capacityErrorPolicy' in openai.inherit && openai.inherit.capacityErrorPolicy === ROTATE_IMMEDIATELY,
    }
  }

  const { installationSeed, capacityErrorPolicy, ...configuration } = openai
  return {
    profiles: { ...others, openai: configuration },
    installationSeed: typeof installationSeed === 'string'
      ? installationSeed
      : '',
    rotateImmediatelyOnCapacityError: capacityErrorPolicy === ROTATE_IMMEDIATELY,
  }
}

export function encodeKeyProfiles(profiles: ProviderRequestProfiles, installationSeed: string, rotateImmediatelyOnCapacityError = false): ProviderRequestProfiles {
  // Key 专属选项只随这一把 Key 保存；仅设置选项时仍继承全局 UA
  const keyOptions: ProviderRequestProfile = {}
  if (installationSeed)
    keyOptions.installationSeed = installationSeed
  if (rotateImmediatelyOnCapacityError)
    keyOptions.capacityErrorPolicy = ROTATE_IMMEDIATELY
  if (Object.keys(keyOptions).length === 0)
    return profiles
  return {
    ...profiles,
    openai: profiles.openai
      ? {
          ...profiles.openai,
          ...keyOptions,
        }
      : {
          inherit: keyOptions,
        },
  }
}
