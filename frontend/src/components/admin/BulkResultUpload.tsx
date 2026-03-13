import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { Upload, Download, FileSpreadsheet, CheckCircle, XCircle, AlertCircle, Loader2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import api from '@/utils/api';

interface BulkResultUploadProps {
  selectedClass: string;
  selectedStream?: string;
  selectedSection?: string;
  examType: string;
  academicYear: string;
  gradingSystem: 'nepal' | 'university';
  onUploadComplete: () => void;
}

interface ParsedResult {
  studentId?: string;
  studentName?: string;
  rollNumber?: string;
  subjects: Array<{
    name: string;
    code?: string;
    fullMarks: number;
    passMarks: number;
    obtainedMarks: number;
    theoryObtainedMarks?: number;
    practicalObtainedMarks?: number;
  }>;
  teacherComments?: string;
  totalWorkingDays?: number;
  daysPresent?: number;
}

interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const BulkResultUpload: React.FC<BulkResultUploadProps> = ({
  selectedClass,
  selectedStream,
  selectedSection,
  examType,
  academicYear,
  gradingSystem,
  onUploadComplete,
}) => {
  const { toast } = useToast();
  const dispatch = useAppDispatch();

  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedResult[]>([]);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadResults, setUploadResults] = useState<{
    success: number;
    failed: number;
    errors: Array<{ student: string; error: string }>;
  } | null>(null);

  // Download Excel template
  const downloadTemplate = () => {
    const templateData = [
      {
        'Student ID': 'STU001',
        'Student Name': 'Ram Sharma',
        'Roll Number': '101',
        'English - Full Marks': 100,
        'English - Pass Marks': 40,
        'English - Obtained Marks': 85,
        'Mathematics - Full Marks': 100,
        'Mathematics - Pass Marks': 40,
        'Mathematics - Obtained Marks': 92,
        'Science - Full Marks': 100,
        'Science - Pass Marks': 40,
        'Science - Obtained Marks': 78,
        'Teacher Comments': 'Good performance',
        'Total Working Days': 200,
        'Days Present': 195,
      },
      {
        'Student ID': 'STU002',
        'Student Name': 'Sita Devi',
        'Roll Number': '102',
        'English - Full Marks': 100,
        'English - Pass Marks': 40,
        'English - Obtained Marks': 88,
        'Mathematics - Full Marks': 100,
        'Mathematics - Pass Marks': 40,
        'Mathematics - Obtained Marks': 90,
        'Science - Full Marks': 100,
        'Science - Pass Marks': 40,
        'Science - Obtained Marks': 82,
        'Teacher Comments': 'Excellent',
        'Total Working Days': 200,
        'Days Present': 198,
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Results');

    // Set column widths
    worksheet['!cols'] = [
      { wch: 12 }, // Student ID
      { wch: 20 }, // Student Name
      { wch: 12 }, // Roll Number
      { wch: 20 }, // Subject columns...
      { wch: 20 },
      { wch: 20 },
    ];

    XLSX.writeFile(workbook, `Result_Template_Class_${selectedClass}_${examType}.xlsx`);

    toast({
      title: 'Template Downloaded',
      description: 'Fill in the template with student marks and upload',
    });
  };

  // Parse Excel file
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setUploadResults(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        const parsed = parseExcelData(jsonData);
        setParsedData(parsed);

        const validationResult = validateParsedData(parsed);
        setValidation(validationResult);

        if (validationResult.valid) {
          toast({
            title: 'File Parsed Successfully',
            description: `${parsed.length} student records found`,
          });
        } else {
          toast({
            title: 'Validation Issues Found',
            description: `${validationResult.errors.length} errors detected`,
            variant: 'destructive',
          });
        }
      } catch (error) {
        console.error('Parse error:', error);
        toast({
          title: 'Parse Error',
          description: 'Failed to parse Excel file. Please check the format.',
          variant: 'destructive',
        });
      }
    };
    reader.readAsArrayBuffer(selectedFile);
  };

  // Parse Excel data into structured format
  const parseExcelData = (data: any[]): ParsedResult[] => {
    const results: ParsedResult[] = [];

    data.forEach((row) => {
      // Extract student info
      const studentId = row['Student ID']?.toString().trim();
      const studentName = row['Student Name']?.toString().trim();
      const rollNumber = row['Roll Number']?.toString().trim();

      // Extract subjects dynamically
      const subjects: ParsedResult['subjects'] = [];
      const subjectNames = new Set<string>();

      // Find all subject columns
      Object.keys(row).forEach((key) => {
        const match = key.match(/^(.+) - (Full Marks|Pass Marks|Obtained Marks)$/);
        if (match) {
          subjectNames.add(match[1]);
        }
      });

      // Build subjects array
      subjectNames.forEach((subjectName) => {
        const fullMarks = parseFloat(row[`${subjectName} - Full Marks`]) || 0;
        const passMarks = parseFloat(row[`${subjectName} - Pass Marks`]) || 0;
        const obtainedMarks = parseFloat(row[`${subjectName} - Obtained Marks`]) || 0;

        if (fullMarks > 0) {
          subjects.push({
            name: subjectName,
            fullMarks,
            passMarks,
            obtainedMarks,
          });
        }
      });

      // Extract additional info
      const teacherComments = row['Teacher Comments']?.toString().trim();
      const totalWorkingDays = row['Total Working Days'] ? parseInt(row['Total Working Days']) : undefined;
      const daysPresent = row['Days Present'] ? parseInt(row['Days Present']) : undefined;

      if (subjects.length > 0) {
        results.push({
          studentId,
          studentName,
          rollNumber,
          subjects,
          teacherComments,
          totalWorkingDays,
          daysPresent,
        });
      }
    });

    return results;
  };

  // Validate parsed data
  const validateParsedData = (data: ParsedResult[]): ValidationResult => {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (data.length === 0) {
      errors.push('No valid student data found in the file');
      return { valid: false, errors, warnings };
    }

    data.forEach((result, index) => {
      const rowNum = index + 2; // Excel row number (1-indexed + header)

      // Validate student info
      if (!result.studentId && !result.rollNumber) {
        errors.push(`Row ${rowNum}: Missing Student ID or Roll Number`);
      }

      if (!result.studentName) {
        errors.push(`Row ${rowNum}: Missing Student Name`);
      }

      if (result.subjects.length === 0) {
        errors.push(`Row ${rowNum}: No subjects found`);
      }

      // Validate subjects
      result.subjects.forEach((subject) => {
        if (!subject.name) {
          errors.push(`Row ${rowNum}: Subject without name`);
        }

        if (subject.obtainedMarks > subject.fullMarks) {
          errors.push(`Row ${rowNum} - ${subject.name}: Obtained marks (${subject.obtainedMarks}) exceed full marks (${subject.fullMarks})`);
        }

        if (subject.obtainedMarks < 0) {
          errors.push(`Row ${rowNum} - ${subject.name}: Negative marks not allowed`);
        }

        if (subject.passMarks > subject.fullMarks) {
          warnings.push(`Row ${rowNum} - ${subject.name}: Pass marks exceed full marks`);
        }
      });

      // Validate attendance
      if (result.totalWorkingDays && result.daysPresent) {
        if (result.daysPresent > result.totalWorkingDays) {
          warnings.push(`Row ${rowNum}: Days present exceed total working days`);
        }
      }
    });

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  };

  // Upload results to backend
  const handleUpload = async () => {
    if (!validation?.valid) {
      toast({
        title: 'Validation Failed',
        description: 'Please fix all errors before uploading',
        variant: 'destructive',
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    const successfulUploads: string[] = [];
    const failedUploads: Array<{ student: string; error: string }> = [];

    try {
      // Upload each result individually to handle specific student errors
      for (let i = 0; i < parsedData.length; i++) {
        const result = parsedData[i];
        const studentName = result.studentName || result.studentId || `Row ${i + 2}`;

        try {
          const resultData = {
            studentId: result.studentId,
            studentName: result.studentName,
            class: selectedClass,
            stream: selectedStream,
            section: selectedSection,
            rollNumber: result.rollNumber,
            examType,
            academicYear,
            gradingSystem,
            subjects: result.subjects,
            teacherComments: result.teacherComments,
            totalWorkingDays: result.totalWorkingDays,
            daysPresent: result.daysPresent,
            isPublished: true,
          };

          await api.post('/results', resultData);
          successfulUploads.push(studentName);
        } catch (error: any) {
          const errorMessage = typeof error.response?.data?.message === 'string' 
            ? error.response.data.message 
            : error.message || 'Unknown error';
          failedUploads.push({ student: studentName, error: errorMessage });
        }

        // Update progress
        setUploadProgress(((i + 1) / parsedData.length) * 100);
      }

      // Set results
      setUploadResults({
        success: successfulUploads.length,
        failed: failedUploads.length,
        errors: failedUploads,
      });

      if (failedUploads.length === 0) {
        toast({
          title: 'Upload Complete',
          description: `Successfully uploaded ${successfulUploads.length} results`,
        });
        onUploadComplete();
      } else {
        toast({
          title: 'Upload Completed with Errors',
          description: `${successfulUploads.length} succeeded, ${failedUploads.length} failed`,
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload Failed',
        description: 'An unexpected error occurred',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5" />
          Bulk Result Upload
        </CardTitle>
        <CardDescription>
          Upload Excel file with multiple student results. The system will automatically calculate grades, GPA, and ranks.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Download Template */}
        <div className="flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <Download className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <div className="flex-1">
            <p className="font-medium text-sm">Download Template First</p>
            <p className="text-xs text-muted-foreground">
              Download the Excel template, fill in student marks, and upload
            </p>
          </div>
          <Button onClick={downloadTemplate} variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Download Template
          </Button>
        </div>

        {/* File Upload */}
        <div>
          <Label>Upload Excel File *</Label>
          <Input
            type="file"
            accept=".xlsx,.xls"
            onChange={handleFileChange}
            disabled={isUploading}
            className="mt-2"
          />
          <p className="text-xs text-muted-foreground mt-1">
            Supported formats: .xlsx, .xls
          </p>
        </div>

        {/* Validation Results */}
        {validation && (
          <div className="space-y-3">
            {validation.valid ? (
              <Alert className="bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800">
                <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                <AlertDescription className="text-green-900 dark:text-green-100">
                  ✓ Validation passed! {parsedData.length} student records ready to upload.
                </AlertDescription>
              </Alert>
            ) : (
              <Alert variant="destructive">
                <XCircle className="w-4 h-4" />
                <AlertDescription>
                  <strong>Validation Failed:</strong>
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    {validation.errors.slice(0, 5).map((error, i) => (
                      <li key={i} className="text-sm">{error}</li>
                    ))}
                    {validation.errors.length > 5 && (
                      <li className="text-sm">...and {validation.errors.length - 5} more errors</li>
                    )}
                  </ul>
                </AlertDescription>
              </Alert>
            )}

            {validation.warnings.length > 0 && (
              <Alert className="bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-800">
                <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                <AlertDescription className="text-yellow-900 dark:text-yellow-100">
                  <strong>Warnings:</strong>
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    {validation.warnings.slice(0, 3).map((warning, i) => (
                      <li key={i} className="text-sm">{warning}</li>
                    ))}
                    {validation.warnings.length > 3 && (
                      <li className="text-sm">...and {validation.warnings.length - 3} more warnings</li>
                    )}
                  </ul>
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}

        {/* Parsed Data Summary */}
        {parsedData.length > 0 && validation?.valid && (
          <div className="border rounded-lg p-4">
            <h4 className="font-semibold mb-3">Parsed Data Summary</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div>
                <p className="text-muted-foreground">Total Students</p>
                <p className="font-semibold text-lg">{parsedData.length}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Subjects per Student</p>
                <p className="font-semibold text-lg">{parsedData[0]?.subjects.length || 0}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Class</p>
                <p className="font-semibold text-lg">{selectedClass}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Exam Type</p>
                <p className="font-semibold text-lg">{examType}</p>
              </div>
            </div>
          </div>
        )}

        {/* Upload Progress */}
        {isUploading && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Uploading results...</span>
              <span>{Math.round(uploadProgress)}%</span>
            </div>
            <Progress value={uploadProgress} />
          </div>
        )}

        {/* Upload Results */}
        {uploadResults && (
          <div className="space-y-3">
            <Alert className={uploadResults.failed === 0 ? 'bg-green-50 dark:bg-green-950/20 border-green-200' : ''}>
              <AlertDescription>
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="font-semibold">Upload Complete</span>
                </div>
                <div className="space-y-1 text-sm">
                  <p>✓ Successfully uploaded: {uploadResults.success} results</p>
                  {uploadResults.failed > 0 && (
                    <p className="text-red-600">✗ Failed: {uploadResults.failed} results</p>
                  )}
                </div>
              </AlertDescription>
            </Alert>

            {uploadResults.errors.length > 0 && (
              <Alert variant="destructive">
                <XCircle className="w-4 h-4" />
                <AlertDescription>
                  <strong>Failed Uploads:</strong>
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    {uploadResults.errors.map((err, i) => (
                      <li key={i} className="text-sm">
                        <strong>{err.student}:</strong> {err.error}
                      </li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 justify-end">
          <Button
            onClick={() => {
              setFile(null);
              setParsedData([]);
              setValidation(null);
              setUploadResults(null);
            }}
            variant="outline"
            disabled={isUploading}
          >
            Clear
          </Button>
          <Button
            onClick={handleUpload}
            disabled={!validation?.valid || isUploading || parsedData.length === 0}
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                Upload {parsedData.length} Results
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default BulkResultUpload;
