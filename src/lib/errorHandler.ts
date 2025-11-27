/**
 * Error Handler برای خطاهای Supabase و Database
 */

export interface DatabaseError {
  code?: string;
  message?: string;
  details?: string;
  hint?: string;
}

export interface ErrorHandlerResult {
  shouldFallbackToLocalStorage: boolean;
  userMessage: string;
  technicalMessage: string;
}

/**
 * تفسیر کدهای خطای PostgreSQL و Supabase
 */
export function handleDatabaseError(error: DatabaseError): ErrorHandlerResult {
  const code = error.code || '';
  const message = error.message || '';

  // PGRST204: Column not found in schema cache
  if (code === 'PGRST204' || message.includes('schema cache')) {
    return {
      shouldFallbackToLocalStorage: true,
      userMessage: 'ستون مورد نظر در دیتابیس یافت نشد',
      technicalMessage: `Schema mismatch: ${message}`,
    };
  }

  // PGRST205: Table not found
  if (code === 'PGRST205' || message.includes('does not exist')) {
    return {
      shouldFallbackToLocalStorage: true,
      userMessage: 'جدول در دیتابیس وجود ندارد',
      technicalMessage: `Table not found: ${message}`,
    };
  }

  // PGRST116: No rows found (empty result)
  if (code === 'PGRST116') {
    return {
      shouldFallbackToLocalStorage: false,
      userMessage: 'داده‌ای یافت نشد',
      technicalMessage: 'No rows returned',
    };
  }

  // 23505: Unique violation
  if (code === '23505' || message.includes('duplicate key')) {
    return {
      shouldFallbackToLocalStorage: false,
      userMessage: 'این رکورد قبلاً ثبت شده است',
      technicalMessage: `Unique constraint violation: ${message}`,
    };
  }

  // 23503: Foreign key violation
  if (code === '23503' || message.includes('foreign key')) {
    return {
      shouldFallbackToLocalStorage: false,
      userMessage: 'ارتباط با رکورد دیگری وجود دارد',
      technicalMessage: `Foreign key violation: ${message}`,
    };
  }

  // 23502: Not null violation
  if (code === '23502' || message.includes('null value')) {
    return {
      shouldFallbackToLocalStorage: false,
      userMessage: 'فیلد الزامی خالی است',
      technicalMessage: `Not null violation: ${message}`,
    };
  }

  // 42P01: Undefined table
  if (code === '42P01' || message.includes('undefined_table')) {
    return {
      shouldFallbackToLocalStorage: true,
      userMessage: 'جدول تعریف نشده است',
      technicalMessage: `Undefined table: ${message}`,
    };
  }

  // 42703: Undefined column
  if (code === '42703' || message.includes('undefined_column')) {
    return {
      shouldFallbackToLocalStorage: true,
      userMessage: 'ستون تعریف نشده است',
      technicalMessage: `Undefined column: ${message}`,
    };
  }

  // Network errors
  if (message.includes('fetch') || message.includes('network')) {
    return {
      shouldFallbackToLocalStorage: true,
      userMessage: 'خطا در اتصال به سرور',
      technicalMessage: `Network error: ${message}`,
    };
  }

  // Authentication errors
  if (code === '401' || message.includes('JWT') || message.includes('auth')) {
    return {
      shouldFallbackToLocalStorage: false,
      userMessage: 'خطای احراز هویت',
      technicalMessage: `Auth error: ${message}`,
    };
  }

  // Permission errors
  if (code === '403' || message.includes('permission')) {
    return {
      shouldFallbackToLocalStorage: false,
      userMessage: 'شما دسترسی ندارید',
      technicalMessage: `Permission denied: ${message}`,
    };
  }

  // خطای عمومی
  return {
    shouldFallbackToLocalStorage: true,
    userMessage: 'خطای غیرمنتظره رخ داد',
    technicalMessage: message || 'Unknown error',
  };
}

/**
 * لاگ کردن خطا با جزئیات
 */
export function logDatabaseError(
  operation: string,
  error: DatabaseError,
  context?: Record<string, any>
) {
  const handled = handleDatabaseError(error);
  
  console.error(`❌ Database Error [${operation}]:`, {
    code: error.code,
    message: error.message,
    details: error.details,
    hint: error.hint,
    context,
    handled: {
      userMessage: handled.userMessage,
      shouldFallback: handled.shouldFallbackToLocalStorage,
    },
  });

  return handled;
}

/**
 * تشخیص اینکه آیا خطا مربوط به نبود جدول/ستون است
 */
export function isSchemaError(error: DatabaseError): boolean {
  const code = error.code || '';
  const message = error.message || '';
  
  return (
    code === 'PGRST204' ||
    code === 'PGRST205' ||
    code === '42P01' ||
    code === '42703' ||
    message.includes('schema cache') ||
    message.includes('does not exist') ||
    message.includes('undefined_table') ||
    message.includes('undefined_column')
  );
}

/**
 * تشخیص اینکه آیا باید از localStorage استفاده کرد
 */
export function shouldUseLocalStorage(error: DatabaseError): boolean {
  return handleDatabaseError(error).shouldFallbackToLocalStorage;
}
