import { AbstractControl, ValidationErrors } from "@angular/forms";

export abstract class CustomValidators {
  private constructor(){}

  public static validateBlankSpaces(control: AbstractControl): ValidationErrors | null{
    const { value } = control;

    if(value.trim().length === 0){
      return { validate_blank_spaces: true };
    }
    return null;
  }
}
