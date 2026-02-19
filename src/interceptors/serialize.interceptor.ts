// import {
//   NestInterceptor,
//   ExecutionContext,
//   CallHandler,
//   UseInterceptors,
// } from '@nestjs/common';

// import { Observable } from 'rxjs';
// import { map } from 'rxjs/operators';
// import { plainToClass } from 'class-transformer';

// interface ClassConstructor {
//   new (...args: any[]): {};
// }

// export function Serialize(dto: ClassConstructor) {
//   return UseInterceptors(new SerializeInterceptor(dto));
// }

// export class SerializeInterceptor implements NestInterceptor {
//   constructor(private dto: any) {}

//   intercept(
//     context: ExecutionContext,
//     next: CallHandler<any>,
//   ): Observable<any> | Promise<Observable<any>> {
//     // run something before request is handled
//     // by the request handler

//     // console.log('im running before the handler', context);

//     return next.handle().pipe(
//       map((data: any) => {
//         // run something before the response is sent out
//         // console.log('im running before response is send out', data);

//         return plainToClass(this.dto, data, { excludeExtraneousValues: true });
//       }),
//     );
//   }
// }

import {
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  UseInterceptors,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { plainToClass, ClassConstructor } from 'class-transformer';

export function Serialize<T>(dto: ClassConstructor<T>) {
  return UseInterceptors(new SerializeInterceptor(dto));
}

export class SerializeInterceptor<T> implements NestInterceptor<T, T> {
  constructor(private dto: ClassConstructor<T>) {}

  intercept(context: ExecutionContext, next: CallHandler<T>): Observable<T> {
    return next.handle().pipe(
      map((data: T) => {
        return plainToClass(this.dto, data, {
          excludeExtraneousValues: true,
        });
      }),
    );
  }
}
