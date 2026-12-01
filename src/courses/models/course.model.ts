import { ObjectType, Field, ID, Int } from '@nestjs/graphql';

@ObjectType('Course')
export class CourseModel {
  @Field(() => ID)
  id: number;

  @Field()
  title: string;

  @Field({ nullable: true })
  description?: string;

  @Field(() => Int, { nullable: true })
  credits?: number;
}